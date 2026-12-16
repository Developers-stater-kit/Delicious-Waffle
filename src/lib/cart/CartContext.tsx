'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { MenuItem, OrderRecord } from '@/lib/cms/types';

export interface CartEntry {
  item: MenuItem;
  quantity: number;
}

export interface CartToastState {
  id: number;
  message: string;
  showTrayAction?: boolean;
}

const CART_STORAGE_KEY = 'dh-cart-v1';

interface CartContextValue {
  entries: CartEntry[];
  totalCount: number;
  totalAmount: number;
  isDrawerOpen: boolean;
  lastAddedId: string | null;
  lastOrder: OrderRecord | null;
  toast: CartToastState | null;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: MenuItem) => void;
  updateQty: (id: string, delta: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  setLastOrder: (order: OrderRecord | null) => void;
  dismissToast: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<CartEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [lastAddedId, setLastAddedId] = useState<string | null>(null);
  const [lastOrder, setLastOrderState] = useState<OrderRecord | null>(null);
  const [toast, setToast] = useState<CartToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, showTrayAction = true) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), message, showTrayAction });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Hydrate tray from localStorage after mount so SSR and initial client HTML always match
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartEntry[];
        if (Array.isArray(parsed)) {
          setEntries(
            parsed.filter(
              (entry) =>
                entry?.item?.id &&
                typeof entry.quantity === 'number' &&
                entry.quantity > 0
            )
          );
        }
      }
    } catch {
      // Ignore malformed storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Ignore storage quota issues
    }
  }, [entries, hydrated]);

  // Sync cart across browser tabs
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== CART_STORAGE_KEY) return;
      try {
        const parsed = e.newValue ? (JSON.parse(e.newValue) as CartEntry[]) : [];
        if (Array.isArray(parsed)) setEntries(parsed);
      } catch {
        // Ignore
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const setLastOrder = useCallback(
    (order: OrderRecord | null) => {
      setLastOrderState(order);
      if (order) {
        showToast(`Thanks for ordering! Ref: ${order.id}`, false);
      }
    },
    [showToast]
  );

  const addItem = useCallback(
    (item: MenuItem) => {
      setLastOrderState(null);
      setEntries((prev) => {
        const idx = prev.findIndex((e) => e.item.id === item.id);
        if (idx === -1) return [...prev, { item, quantity: 1 }];
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      });
      setLastAddedId(item.id);
      showToast(`Added ${item.name} to tray`, true);
      window.setTimeout(() => {
        setLastAddedId((current) => (current === item.id ? null : current));
      }, 900);
    },
    [showToast]
  );

  const updateQty = useCallback((id: string, delta: number) => {
    setEntries((prev) =>
      prev
        .map((e) =>
          e.item.id === id ? { ...e, quantity: e.quantity + delta } : e
        )
        .filter((e) => e.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((id: string) => {
    setEntries((prev) => prev.filter((e) => e.item.id !== id));
  }, []);

  const clearCart = useCallback(() => setEntries([]), []);

  const totals = useMemo(() => {
    return entries.reduce(
      (acc, cur) => {
        acc.totalCount += cur.quantity;
        acc.totalAmount += cur.item.price * cur.quantity;
        return acc;
      },
      { totalCount: 0, totalAmount: 0 }
    );
  }, [entries]);

  return (
    <CartContext.Provider
      value={{
        entries,
        totalCount: totals.totalCount,
        totalAmount: totals.totalAmount,
        isDrawerOpen,
        lastAddedId,
        lastOrder,
        toast,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        addItem,
        updateQty,
        removeItem,
        clearCart,
        setLastOrder,
        dismissToast,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
