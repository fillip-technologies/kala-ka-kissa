import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useCart } from '../context/useCart'
import { catalogItem } from '../pages/shop/shopUtils'

const SHOW_MS = 4000

/** "Added to your bag" pop-up after Add to cart, with quick links to the bag and checkout. */
export default function CartToast() {
  const { lastAdded, dismissAdded, count } = useCart()
  const { pathname } = useLocation()

  useEffect(() => {
    if (!lastAdded) return undefined
    const timer = setTimeout(dismissAdded, SHOW_MS)
    return () => clearTimeout(timer)
  }, [lastAdded, dismissAdded])

  // Leaving the page closes it (and it's pointless on the bag/checkout pages themselves)
  useEffect(() => {
    dismissAdded()
  }, [pathname, dismissAdded])

  if (!lastAdded || pathname === '/cart' || pathname === '/checkout') return null
  const item = catalogItem(lastAdded.id)

  return (
    <div role="status" aria-live="polite" data-cart-toast className="fixed z-[60] right-4 left-4 sm:left-auto bottom-4 sm:bottom-6 sm:right-6 sm:w-[360px] rounded-2xl bg-[#FFFDF9] border border-[#E8DDCF] shadow-[0_24px_60px_-20px_rgba(34,28,25,0.45)] p-4 font-master-body">
      <div className="flex gap-3">
        {item?.image && <img src={item.image} alt="" className="w-14 h-14 rounded-xl object-cover bg-[#F3EEEA]" />}
        <div className="flex-1 min-w-0">
          <p className="text-[12px] font-semibold uppercase tracking-wider text-[#2E6B3A]">✓ Added to your bag</p>
          <p className="mt-0.5 text-[14.5px] font-semibold text-[#221C19] truncate">
            {item?.title || 'Item'}{lastAdded.qty > 1 ? ` × ${lastAdded.qty}` : ''}
          </p>
          <p className="text-[12.5px] text-[#8C7F76]">{count} {count === 1 ? 'piece' : 'pieces'} in your bag</p>
        </div>
        <button type="button" onClick={dismissAdded} aria-label="Close" className="self-start text-[#8C7F76] hover:text-[#221C19] text-lg leading-none cursor-pointer">×</button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Link to="/cart" className="h-10 grid place-items-center rounded-full border border-[#E0D5C7] text-[13px] font-semibold text-[#221C19] hover:border-[#904528] hover:text-[#904528]">View bag</Link>
        <Link to="/checkout" className="h-10 grid place-items-center rounded-full bg-[#904528] text-[13px] font-semibold text-white hover:bg-[#7b381e]">Checkout</Link>
      </div>
    </div>
  )
}
