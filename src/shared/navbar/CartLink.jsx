import { Link } from 'react-router-dom'
import { useCart } from '../../context/useCart'

/** Bag icon with the number of pieces in the cart → /cart */
export default function CartLink({ onClick, className = '' }) {
  const { count } = useCart()
  return (
    <Link to="/cart" onClick={onClick} aria-label={`Your bag, ${count} ${count === 1 ? 'item' : 'items'}`} className={`relative grid place-items-center w-10 h-10 rounded-full text-[#221C19] hover:text-[#904528] hover:bg-black/5 transition-colors ${className}`}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z" />
        <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
      </svg>
      {count > 0 && (
        <span data-cart-count className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#904528] text-white text-[10.5px] font-bold grid place-items-center">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </Link>
  )
}
