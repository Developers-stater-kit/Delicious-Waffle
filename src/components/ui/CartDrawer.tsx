'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useCart } from '@/lib/cart/CartContext';
import { CloseIcon } from './Icons';

interface CartDrawerProps {
  currency: string;
}

export function CartDrawer({ currency }: CartDrawerProps) {
  const {
    entries,
    totalAmount,
    isDrawerOpen,
    lastOrder,
    closeDrawer,
    updateQty,
    removeItem,
    clearCart,
    setLastOrder,
  } = useCart();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isDrawerOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!entries.length) return;
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerPhone,
          notes,
          items: entries.map((entry) => ({
            id: entry.item.id,
            quantity: entry.quantity,
          })),
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        order?: NonNullable<typeof lastOrder>;
      };
      if (!res.ok || !json.order) {
        setErrorMsg(json.error || 'Could not place order');
      } else {
        setLastOrder(json.order);
        clearCart();
        setCustomerName('');
        setCustomerPhone('');
        setNotes('');
      }
    } catch {
      setErrorMsg('Network error placing order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="dh-drawer-backdrop"
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-label="Your waffle order"
      onClick={closeDrawer}
    >
      <div className="dh-drawer" data-lenis-prevent onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="dh-menu-card__name" style={{ fontSize: 28 }}>
            Your tray
          </h2>
          <button
            type="button"
            className="dh-icon-btn"
            aria-label="Close order drawer"
            onClick={closeDrawer}
          >
            <CloseIcon />
          </button>
        </div>

        {entries.length === 0 ? (
          <div style={{ marginTop: 12, display: 'grid', gap: 12 }}>
            {lastOrder ? (
              <div
                style={{
                  padding: 16,
                  border: '1.5px solid var(--ink)',
                  borderRadius: 20,
                  backgroundColor: 'var(--surface)',
                }}
              >
                <p className="dh-eyebrow" style={{ marginBottom: 6 }}>
                  Order confirmed
                </p>
                <p style={{ fontWeight: 700, marginBottom: 6 }}>
                  Ref: {lastOrder.id} · {currency}
                  {lastOrder.total}
                </p>
                <p style={{ fontSize: 14, color: 'var(--ink-2)' }}>
                  Pressed hot when you arrive, {lastOrder.customerName}.
                </p>
              </div>
            ) : (
              <p className="dh-lead">
                Your tray is empty. Tap + Add on any waffle or drink to start.
              </p>
            )}
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gap: 12 }}>
              {entries.map(({ item, quantity }) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    padding: 12,
                    border: '1px solid var(--line)',
                    borderRadius: 16,
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700 }}>{item.name}</div>
                    <div style={{ fontSize: 14, color: 'var(--ink-2)' }}>
                      {currency}
                      {item.price} × {quantity}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                    <button
                      type="button"
                      className="dh-icon-btn"
                      aria-label={`Decrease ${item.name}`}
                      onClick={() => updateQty(item.id, -1)}
                    >
                      −
                    </button>
                    <span style={{ minWidth: 20, textAlign: 'center', fontWeight: 700 }}>
                      {quantity}
                    </span>
                    <button
                      type="button"
                      className="dh-icon-btn"
                      aria-label={`Increase ${item.name}`}
                      onClick={() => updateQty(item.id, 1)}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      className="dh-icon-btn"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => removeItem(item.id)}
                      style={{ color: 'var(--accent)' }}
                    >
                      <CloseIcon width={16} height={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                paddingBlock: 12,
                borderTop: '1px solid var(--line)',
                fontWeight: 700,
                fontSize: 18,
              }}
            >
              <span>Total</span>
              <span>
                {currency}
                {totalAmount}
              </span>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
              <label className="dh-admin__field" style={{ marginBottom: 0 }}>
                <span className="dh-admin__label">Your name</span>
                <input
                  className="dh-admin__input"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Aarav"
                />
              </label>
              <label className="dh-admin__field" style={{ marginBottom: 0 }}>
                <span className="dh-admin__label">Phone</span>
                <input
                  className="dh-admin__input"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+91 ..."
                />
              </label>
              <label className="dh-admin__field" style={{ marginBottom: 0 }}>
                <span className="dh-admin__label">Notes (optional)</span>
                <input
                  className="dh-admin__input"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Extra crisp, sauce on the side"
                />
              </label>

              {errorMsg && (
                <p style={{ color: 'var(--accent)', fontSize: 14 }}>{errorMsg}</p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="dh-btn dh-btn--primary"
              >
                {submitting ? 'Sending to iron...' : 'Place pickup order'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
