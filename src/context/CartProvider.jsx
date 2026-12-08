import { useCallback, useEffect, useMemo, useState } from 'react'
import { CartContext } from './cart-context'

const STORAGE_KEY = 'kkk-cart'

const readStoredCart = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

// Cart lives in React state and is mirrored to localStorage.
// Items: [{ id, qty }] with backend product ids ('p-12' painting, 'c-14' craft).
// Prices and stock are always re-checked by the backend quote at checkout.
export default function CartProvider({ children }) {
  const [items, setItems] = useState(readStoredCart)
  // Last item added (drives the "Added to your bag" toast): { id, qty, at }
  const [lastAdded, setLastAdded] = useState(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      /* storage unavailable — cart still works for this session */
    }
  }, [items])

  const addItem = useCallback((id, maxQty = Infinity) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === id)
      if (existing) {
        return prev.map((i) =>
          i.id === id ? { ...i, qty: Math.min(i.qty + 1, maxQty) } : i
        )
      }
      return [...prev, { id, qty: 1 }]
    })
    setLastAdded((last) => ({ id, qty: last?.id === id && Date.now() - last.at < 500 ? last.qty + 1 : 1, at: Date.now() }))
  }, [])

  // "Buy now": make sure the piece is in the bag with exactly `qty` (no doubling on repeat clicks)
  const buyNow = useCallback((id, qty = 1, maxQty = Infinity) => {
    const next = Math.max(1, Math.min(Math.floor(Number(qty) || 1), maxQty, 1000))
    setItems((prev) => (prev.some((i) => i.id === id) ? prev.map((i) => (i.id === id ? { ...i, qty: next } : i)) : [...prev, { id, qty: next }]))
  }, [])

  const dismissAdded = useCallback(() => setLastAdded(null), [])

  const removeItem = useCallback((id) => {
    setItems((prev) => prev.filter((i) => i.id !== id))
  }, [])

  const setQty = useCallback((id, qty, maxQty = Infinity) => {
    const next = Math.max(1, Math.min(Math.floor(Number(qty) || 1), maxQty, 1000))
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty: next } : i)))
  }, [])

  const clear = useCallback(() => setItems([]), [])

  // Apply a corrected bag from the backend stock check ([{ id, qty }])
  const replaceItems = useCallback((next) => setItems(next.map(({ id, qty }) => ({ id, qty }))), [])

  const value = useMemo(
    () => ({
      items,
      count: items.reduce((sum, i) => sum + i.qty, 0),
      addItem,
      removeItem,
      setQty,
      clear,
      replaceItems,
      buyNow,
      lastAdded,
      dismissAdded,
      isInCart: (id) => items.some((i) => i.id === id),
    }),
    [items, addItem, removeItem, setQty, clear, replaceItems, buyNow, lastAdded, dismissAdded]
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
