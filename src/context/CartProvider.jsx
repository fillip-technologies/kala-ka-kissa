import { useCallback, useEffect, useMemo, useState } from 'react';
import { CartContext } from './cart-context';

const STORAGE_KEY = 'kkk-cart';

const readStoredCart = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

// Cart lives in React state and is mirrored to localStorage.
// Items: [{ id, qty }]. Checkout always rechecks price and stock on the server.
export default function CartProvider({ children }) {
  const [items, setItems] = useState(readStoredCart);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable — cart still works for this session */
    }
  }, [items]);

  const addItem = useCallback((id, maxQty = Infinity) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === id);
      if (existing) {
        return prev.map((i) => (i.id === id ? { ...i, qty: Math.min(i.qty + 1, maxQty) } : i));
      }
      return [...prev, { id, qty: 1 }];
    });
  }, []);

  const removeItem = useCallback((id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const setQuantity = useCallback((id, qty) => {
    if (Number.isInteger(qty) && qty >= 1 && qty <= 1000)
      setItems((prev) => prev.map((item) => (item.id === id ? { ...item, qty } : item)));
  }, []);
  const value = useMemo(
    () => ({
      items,
      count: items.reduce((sum, i) => sum + i.qty, 0),
      addItem,
      removeItem,
      setQuantity,
      isInCart: (id) => items.some((i) => i.id === id),
    }),
    [items, addItem, removeItem, setQuantity],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
