'use client';

import type { NewsletterRecord, OrderRecord } from '@/lib/cms/types';

interface OrdersInboxProps {
  orders: OrderRecord[];
  subscribers: NewsletterRecord[];
  currency: string;
  onOrderUpdated: (updated: OrderRecord) => void;
  notify: (msg: string) => void;
}

export function OrdersInbox({
  orders,
  subscribers,
  currency,
  onOrderUpdated,
  notify,
}: OrdersInboxProps) {
  const updateStatus = async (id: string, status: OrderRecord['status']) => {
    const res = await fetch('/api/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    const json = (await res.json()) as { data?: OrderRecord };
    if (res.ok && json.data) {
      onOrderUpdated(json.data);
      notify(`Order ${id} marked ${status}`);
    }
  };

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <div className="dh-admin__card">
        <h3 className="dh-menu-card__name" style={{ marginBottom: 16 }}>
          Pickup Orders ({orders.length})
        </h3>
        {orders.length === 0 ? (
          <p style={{ color: 'var(--ink-2)' }}>No orders placed yet.</p>
        ) : (
          <div className="dh-admin__list">
            {orders.map((order) => (
              <div
                key={order.id}
                className="dh-admin__row"
                style={{ gridTemplateColumns: '1fr auto' }}
              >
                <div>
                  <div style={{ fontWeight: 700 }}>
                    {order.customerName} ({order.customerPhone}) · {currency}
                    {order.total}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--ink-2)', marginTop: 4 }}>
                    {order.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                  </div>
                  {order.notes && (
                    <div style={{ fontSize: 13, marginTop: 4 }}>Note: {order.notes}</div>
                  )}
                </div>
                <select
                  className="dh-admin__select"
                  value={order.status}
                  onChange={(e) =>
                    updateStatus(order.id, e.target.value as OrderRecord['status'])
                  }
                >
                  <option value="new">New</option>
                  <option value="preparing">On the iron</option>
                  <option value="completed">Picked up</option>
                </select>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="dh-admin__card">
        <h3 className="dh-menu-card__name" style={{ marginBottom: 16 }}>
          Drop List Subscribers ({subscribers.length})
        </h3>
        {subscribers.length === 0 ? (
          <p style={{ color: 'var(--ink-2)' }}>No subscribers yet.</p>
        ) : (
          <div style={{ display: 'grid', gap: 8 }}>
            {subscribers.map((sub) => (
              <div
                key={sub.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '8px 12px',
                  border: '1px solid var(--line)',
                  borderRadius: 12,
                }}
              >
                <span>{sub.email}</span>
                <span style={{ fontSize: 13, color: 'var(--ink-2)' }}>
                  {new Date(sub.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
