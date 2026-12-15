'use client';

import { useCart } from '@/lib/cart/CartContext';
import { CloseIcon } from './Icons';

export function CartToast() {
  const { toast, totalCount, openDrawer, dismissToast } = useCart();
  if (!toast) return null;

  return (
    <div key={toast.id} className="dh-toast" role="status" aria-live="polite">
      <span className="dh-toast__dot" aria-hidden="true" />
      <span className="dh-toast__msg">{toast.message}</span>
      {toast.showTrayAction && (
        <button
          type="button"
          className="dh-toast__action"
          onClick={() => {
            dismissToast();
            openDrawer();
          }}
        >
          View tray ({totalCount})
        </button>
      )}
      <button
        type="button"
        className="dh-toast__close"
        aria-label="Dismiss notification"
        onClick={dismissToast}
      >
        <CloseIcon width={14} height={14} />
      </button>
    </div>
  );
}
