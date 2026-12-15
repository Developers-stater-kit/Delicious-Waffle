import fs from 'node:fs/promises';
import path from 'node:path';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import type { MediaAsset } from '@/components/admin/MediaField';
import { getCollection, getStorefrontData } from '@/lib/cms/repository';
import type { NewsletterRecord, OrderRecord } from '@/lib/cms/types';
import { isAdminAuthenticated } from '@/lib/security/auth';
import { UPLOADS_DIR } from '@/lib/security/safePath';

export const dynamic = 'force-dynamic';

async function loadMediaLibrary(): Promise<MediaAsset[]> {
  const folders = ['hero', 'signatures', 'menu', 'about', 'instagram', 'starter'];
  const all: MediaAsset[] = [];

  for (const folder of folders) {
    try {
      const entries = await fs.readdir(path.resolve(UPLOADS_DIR, folder), {
        withFileTypes: true,
      });
      for (const entry of entries) {
        if (entry.isFile() && /\.(webp|avif|png|jpe?g)$/i.test(entry.name)) {
          all.push({
            url: `/uploads/${folder}/${entry.name}`,
            folder,
            name: entry.name,
          });
        }
      }
    } catch {
      // Folder may not exist yet
    }
  }
  return all;
}

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();

  if (!authenticated) {
    return (
      <AdminDashboard
        initialAuthenticated={false}
        initialData={null}
        initialMedia={[]}
        initialOrders={[]}
        initialSubscribers={[]}
      />
    );
  }

  const [data, media, orders, subscribers] = await Promise.all([
    getStorefrontData(),
    loadMediaLibrary(),
    getCollection<OrderRecord[]>('orders'),
    getCollection<NewsletterRecord[]>('newsletter'),
  ]);

  return (
    <AdminDashboard
      initialAuthenticated
      initialData={data}
      initialMedia={media}
      initialOrders={orders}
      initialSubscribers={subscribers}
    />
  );
}
