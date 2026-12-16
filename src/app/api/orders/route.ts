import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  appendOrderRecord,
  getCollection,
  saveCollection,
} from '@/lib/cms/repository';
import { orderSubmissionSchema } from '@/lib/cms/schemas';
import type { MenuItem, OrderRecord } from '@/lib/cms/types';
import { isAdminAuthenticated } from '@/lib/security/auth';

const orderStatusSchema = z.object({
  id: z.string().trim().min(2).max(80),
  status: z.enum(['new', 'preparing', 'completed']),
});

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const orders = await getCollection<OrderRecord[]>('orders');
  return NextResponse.json({ data: orders });
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = orderSubmissionSchema.safeParse(body);
    if (!parsed.success) {
      const firstError =
        parsed.error.issues[0]?.message ||
        'Please complete your name, valid phone number, and cart items';
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const menu = await getCollection<MenuItem[]>('menu');
    const menuMap = new Map(menu.map((item) => [item.id, item]));

    // Always compute pricing server-side from trusted catalog data
    const verifiedItems: OrderRecord['items'] = [];
    let total = 0;

    for (const reqItem of parsed.data.items) {
      const catalogItem = menuMap.get(reqItem.id);
      if (!catalogItem || !catalogItem.available) {
        return NextResponse.json(
          { error: 'One or more selected items are unavailable' },
          { status: 400 }
        );
      }
      verifiedItems.push({
        id: catalogItem.id,
        name: catalogItem.name,
        price: catalogItem.price,
        quantity: reqItem.quantity,
      });
      total += catalogItem.price * reqItem.quantity;
    }

    const record: OrderRecord = {
      id: `ord-${crypto.randomUUID().slice(0, 8)}`,
      customerName: parsed.data.customerName,
      customerPhone: parsed.data.customerPhone,
      notes: parsed.data.notes,
      items: verifiedItems,
      total,
      status: 'new',
      createdAt: new Date().toISOString(),
    };

    await appendOrderRecord(record);
    return NextResponse.json({ order: record }, { status: 201 });
  } catch (err) {
    console.error('Failed to place order:', err);
    return NextResponse.json({ error: 'Could not place order' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body: unknown = await request.json();
    const parsed = orderStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid status update' }, { status: 400 });
    }

    const orders = await getCollection<OrderRecord[]>('orders');
    const idx = orders.findIndex((o) => o.id === parsed.data.id);
    if (idx === -1) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const updated = [...orders];
    updated[idx] = { ...updated[idx], status: parsed.data.status };
    await saveCollection('orders', updated);
    return NextResponse.json({ data: updated[idx] });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
