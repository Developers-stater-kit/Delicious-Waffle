'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import type {
  FullStorefrontPayload,
  NewsletterRecord,
  OrderRecord,
} from '@/lib/cms/types';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { InstagramManager } from './InstagramManager';
import type { MediaAsset } from './MediaField';
import { MenuManager } from './MenuManager';
import { OrdersInbox } from './OrdersInbox';
import { ReviewManager } from './ReviewManager';
import { SignaturesEditor } from './SiteAndSignaturesEditors';
import { SiteSettingsEditor } from './SiteSettingsEditor';

type TabId = 'menu' | 'signatures' | 'reviews' | 'instagram' | 'site' | 'orders';

interface AdminDashboardProps {
  initialAuthenticated: boolean;
  initialData: FullStorefrontPayload | null;
  initialMedia: MediaAsset[];
  initialOrders: OrderRecord[];
  initialSubscribers: NewsletterRecord[];
}

export function AdminDashboard({
  initialAuthenticated,
  initialData,
  initialMedia,
  initialOrders,
  initialSubscribers,
}: AdminDashboardProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  const [tab, setTab] = useState<TabId>('menu');
  const [data, setData] = useState<FullStorefrontPayload | null>(initialData);
  const [media, setMedia] = useState<MediaAsset[]>(initialMedia);
  const [orders, setOrders] = useState<OrderRecord[]>(initialOrders);
  const [subscribers, setSubscribers] = useState<NewsletterRecord[]>(initialSubscribers);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      setLoginError('Invalid admin password');
      return;
    }
    window.location.reload();
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setAuthenticated(false);
    setData(null);
  };

  if (!authenticated || !data) {
    return (
      <div className="dh-admin" style={{ display: 'grid', placeItems: 'center', padding: 24 }}>
        <form
          onSubmit={handleLogin}
          className="dh-admin__card"
          style={{ width: 'min(420px, 100%)' }}
        >
          <div style={{ marginBottom: 20 }}>
            <BrandLogo name="DeliciousHouse" />
          </div>
          <h1 className="dh-menu-card__name" style={{ fontSize: 28, marginBottom: 8 }}>
            Studio Admin
          </h1>
          <p style={{ color: 'var(--ink-2)', fontSize: 15, marginBottom: 20 }}>
            Sign in to swap photography, edit menu prices, reviews, and café details.
          </p>
          <label className="dh-admin__field">
            <span className="dh-admin__label">Admin password</span>
            <input
              type="password"
              required
              className="dh-admin__input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          {loginError && (
            <p style={{ color: 'var(--accent)', fontSize: 14, marginBottom: 12 }}>
              {loginError}
            </p>
          )}
          <button type="submit" className="dh-btn dh-btn--primary" style={{ width: '100%' }}>
            Unlock Studio
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="dh-admin">
      <header className="dh-admin__header">
        <div className="dh-container dh-admin__header-inner">
          <BrandLogo name={`${data.site.brand.name} Studio`} />
          <div style={{ display: 'flex', gap: 12 }}>
            <Link href="/" className="dh-btn dh-btn--ghost dh-btn--sm">
              View live site →
            </Link>
            <button
              type="button"
              className="dh-btn dh-btn--ghost dh-btn--sm"
              onClick={handleLogout}
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="dh-container">
        <div className="dh-admin__tabs" role="tablist">
          {(
            [
              ['menu', 'Menu CRUD'],
              ['signatures', 'Signatures'],
              ['reviews', 'Reviews CRUD'],
              ['instagram', 'Instagram Wall'],
              ['site', 'Site, Photos & Find Us'],
              ['orders', `Orders & Drops (${orders.length})`],
            ] as Array<[TabId, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className="dh-chip"
              aria-pressed={tab === id}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'menu' && (
          <MenuManager
            items={data.menu}
            currency={data.site.brand.currencySymbol}
            library={media}
            onChange={(menu) => setData({ ...data, menu })}
            onUploaded={(asset) => setMedia([asset, ...media])}
            notify={notify}
          />
        )}

        {tab === 'signatures' && (
          <SignaturesEditor
            signatures={data.signatures}
            library={media}
            onChange={(signatures) => setData({ ...data, signatures })}
            onUploaded={(asset) => setMedia([asset, ...media])}
            notify={notify}
          />
        )}

        {tab === 'reviews' && (
          <ReviewManager
            reviews={data.reviews}
            onChange={(reviews) => setData({ ...data, reviews })}
            notify={notify}
          />
        )}

        {tab === 'instagram' && (
          <InstagramManager
            posts={data.instagram}
            library={media}
            onChange={(instagram) => setData({ ...data, instagram })}
            onUploaded={(asset) => setMedia([asset, ...media])}
            notify={notify}
          />
        )}

        {tab === 'site' && (
          <SiteSettingsEditor
            site={data.site}
            library={media}
            onChange={(site) => setData({ ...data, site })}
            onUploaded={(asset) => setMedia([asset, ...media])}
            notify={notify}
          />
        )}

        {tab === 'orders' && (
          <OrdersInbox
            orders={orders}
            subscribers={subscribers}
            currency={data.site.brand.currencySymbol}
            onOrderUpdated={(updated) =>
              setOrders(orders.map((o) => (o.id === updated.id ? updated : o)))
            }
            notify={notify}
          />
        )}
      </div>

      {toast && <div className="dh-admin__toast">{toast}</div>}
    </div>
  );
}
