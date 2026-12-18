import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../../context/useCart'
import { formatPrice } from '../../data/artworks'
import { showComingSoon } from '../../shared/comingSoon'

const CartIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 7h12l-1.2 11.2a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.8L6 7Z" />
    <path d="M9 7V6a3 3 0 0 1 6 0v1" />
  </svg>
)

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
)

/**
 * Reusable artwork / product card.
 * Used on the homepage Bazaar section. Links to /paintings/:slug or /crafts/:slug.
 */
export default function ArtworkCard({ artwork, className = '' }) {
  // eslint-disable-next-line no-unused-vars -- kept for when Buy now goes live
  const { addItem, isInCart, buyNow } = useCart()
  // eslint-disable-next-line no-unused-vars -- kept for when Buy now goes live
  const navigate = useNavigate()
  const [justAdded, setJustAdded] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const soldOut = artwork.stock <= 0
  const isOriginal = artwork.type === 'painting'
  // eslint-disable-next-line no-unused-vars -- kept for when Buy now goes live
  const inCart = isInCart(artwork.id)
  const detailUrl = artwork.type === 'painting' ? `/paintings/${artwork.slug}` : `/crafts/${artwork.slug}`
  // Craft photos are crops of a larger image (see data/crafts.js)
  const imgStyle = artwork.crop
    ? { objectPosition: artwork.crop.position, transform: `scale(${artwork.crop.zoom})`, transformOrigin: artwork.crop.origin }
    : { objectPosition: artwork.imagePosition }

  const handleAdd = () => {
    if (soldOut) return
    addItem(artwork.id, artwork.stock)
    setJustAdded(true)
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setJustAdded(false), 1600)
  }

  const handleBuyNow = () => {
    if (soldOut) return
    // Checkout isn't live yet: show "Coming soon". Restore the lines below when shopping launches.
    showComingSoon()
    // if (!inCart) buyNow(artwork.id, 1, artwork.stock)
    // navigate('/checkout')
  }

  // Badge priority: Sold out → Last piece → Original
  let badge = null
  if (soldOut) badge = { text: 'Sold out', cls: 'bg-[#221C19]/85 text-white' }
  else if (artwork.stock === 1) badge = { text: 'Only 1 left', cls: 'bg-[#904528] text-white' }
  else if (isOriginal) badge = { text: 'Original', cls: 'bg-white/90 text-[#221C19]' }

  return (
    <article className={`bz-card group flex flex-col ${className}`}>
      {/* ---------- Image ---------- */}
      <div className="relative aspect-[4/5] rounded-[22px] overflow-hidden bg-[#EDE7DC] shadow-[0_18px_40px_-18px_rgba(34,28,25,0.35)]">
        <Link to={detailUrl} aria-label={`View ${artwork.title}`} className="absolute inset-0">
          <img
            src={artwork.image}
            alt={artwork.title}
            loading="lazy"
            style={imgStyle}
            className={`w-full h-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.06] ${
              soldOut ? 'grayscale-[60%] opacity-80' : ''
            }`}
          />
        </Link>

        {badge && (
          <span
            className={`absolute top-4 left-4 z-10 px-3 py-1 rounded-full text-[10px] font-semibold tracking-[0.18em] uppercase backdrop-blur-sm ${badge.cls}`}
          >
            {badge.text}
          </span>
        )}

        {/* Hover actions (always visible on touch devices) */}
        {!soldOut && (
          <div className="absolute inset-x-3 bottom-3 z-10 flex gap-2 transition-all duration-500 ease-out [@media(hover:hover)]:translate-y-[130%] [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:translate-y-0 [@media(hover:hover)]:group-focus-within:opacity-100">
            <button
              type="button"
              onClick={handleAdd}
              className="flex-1 inline-flex items-center justify-center gap-2 h-11 rounded-full bg-white/95 backdrop-blur text-[#221C19] text-xs font-semibold tracking-wide hover:bg-white transition-colors cursor-pointer"
            >
              {justAdded ? <CheckIcon /> : <CartIcon />}
              {justAdded ? 'Added' : 'Add to cart'}
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              className="flex-1 h-11 rounded-full bg-[#904528] text-white text-xs font-semibold tracking-wide hover:bg-[#7b381e] transition-colors cursor-pointer"
            >
              Buy now
            </button>
          </div>
        )}
      </div>

      {/* ---------- Info ---------- */}
      <div className="pt-5 px-1 flex flex-col gap-1.5">
        <span className="font-master-body text-[10px] sm:text-[11px] font-semibold tracking-[0.24em] uppercase text-[#904528]">
          {artwork.category}
          <span className="text-[#B5ABA3] font-medium tracking-[0.12em] normal-case"> · {artwork.medium}</span>
        </span>

        <Link to={detailUrl} className="w-fit">
          <h3 className="font-master-heading italic text-2xl sm:text-[1.65rem] leading-tight text-[#1C1613] group-hover:text-[#904528] transition-colors duration-300">
            {artwork.title}
          </h3>
        </Link>

        <p className="font-master-body text-[13px] text-[#6B615B]">
          by <span className="text-[#221C19] font-medium">{artwork.artist.name}</span>
          <span className="text-[#9E948D]"> — {artwork.artist.location}</span>
        </p>

        <div className="mt-2 pt-3 border-t border-[#E8E5DD] flex items-center justify-between">
          <span
            className={`font-master-body font-semibold text-lg tracking-tight ${
              soldOut ? 'text-[#9E948D] line-through' : 'text-[#221C19]'
            }`}
          >
            {formatPrice(artwork.price)}
          </span>
          <span className="font-master-body text-[11px] tracking-wide text-[#9E948D]">
            {artwork.size}
          </span>
        </div>
      </div>
    </article>
  )
}
