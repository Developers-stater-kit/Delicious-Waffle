'use client';

import { useCart } from '@/lib/cart/CartContext';

export function MobileOrderBar({ currency }: { currency: string }) {
  const { totalCount, totalAmount, openDrawer } = useCart();
  if (totalCount === 0) return null;

  return (
    <div className="dh-mobile-bar" role="region" aria-label="Order summary">
      <span style={{ fontFamily: 'var(--font-space-grotesk)', fontWeight: 700, fontSize: 14 }}>
        {totalCount} {totalCount === 1 ? 'item' : 'items'} · {currency}
        {totalAmount}
      </span>
      <button
        type="button"
        className="dh-btn dh-btn--primary dh-btn--sm"
        onClick={openDrawer}
      >
        Order now
      </button>
    </div>
  );
}
