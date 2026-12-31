import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../../../context/useCart'
import { formatPrice } from '../../../data/artworks'
import { CONDITION_LABELS } from '../../../data/paintings'
import { useSection } from '../../../context/useSiteContent'
import { showComingSoon } from '../../../shared/comingSoon'

const CartIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 7h12l-1.2 11.2a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.8L6 7Z" />
    <path d="M9 7V6a3 3 0 0 1 6 0v1" />
  </svg>
)
const CheckIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
)

/**
 * Painting card (shop grid + suggestions) — the painting sits in a cream mat like a framed print,
 * with a museum-label caption underneath. Hover (or touch) reveals Add to cart / Buy now.
 */
export default function PaintingCard({ art, frameRatio }) {
  const t = useSection('page-paintings-painting-card')
  // eslint-disable-next-line no-unused-vars -- kept for when Buy now goes live
  const { addItem, isInCart, buyNow } = useCart()
  // eslint-disable-next-line no-unused-vars -- kept for when Buy now goes live
  const navigate = useNavigate()
  const [justAdded, setJustAdded] = useState(false)
  const timerRef = useRef(null)
  useEffect(() => () => clearTimeout(timerRef.current), [])

  const soldOut = art.stock <= 0
  const inCart = isInCart(art.id)
  const detailUrl = `/paintings/${art.slug}`

  const handleAdd = () => {
    if (soldOut) return
    addItem(art.id, art.stock)
    setJustAdded(true)
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setJustAdded(false), 1600)
  }
  const handleBuy = () => {
    if (soldOut) return
    // Checkout isn't live yet: show "Coming soon". Restore the lines below when shopping launches.
    showComingSoon()
    // if (!inCart) buyNow(art.id, 1, art.stock)
    // navigate('/checkout')
  }

  let badge = null
  if (soldOut) badge = { text: 'Sold', cls: 'bg-[#221C19] text-white' }
  else if (art.secondHand) badge = { text: 'Pre-loved', cls: 'bg-[#2F5D50] text-white' }
  else if (art.stock === 1) badge = { text: 'One of one', cls: 'bg-[#904528] text-white' }
  else if (art.year >= 2026) badge = { text: 'New', cls: 'bg-[#FFFDF9] text-[#221C19]' }

  return (
    <article className="gc-item group">
      {/* Mat + painting */}
      <div className="relative bg-[#FFFDF9] p-3 sm:p-4 border border-[#E8DDCF] shadow-[0_24px_50px_-30px_rgba(34,28,25,0.55)] transition-shadow duration-500 group-hover:shadow-[0_34px_60px_-30px_rgba(34,28,25,0.7)]">
        <div className="relative overflow-hidden bg-[#EDE7DC] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)]" style={{ aspectRatio: frameRatio || art.ratio }}>
          <Link to={detailUrl} aria-label={`View ${art.title} by ${art.artist.name}`} className="absolute inset-0">
            <img
              src={art.image}
              alt={art.title}
              loading="lazy"
              style={{ objectPosition: art.imagePosition }}
              className={`w-full h-full object-cover transition-transform duration-[1100ms] ease-out group-hover:scale-[1.07] ${soldOut ? 'grayscale-[70%] opacity-75' : ''}`}
              draggable="false"
            />
          </Link>

          {badge && (
            <span className={`absolute top-3 left-3 z-10 px-2.5 py-1 text-[10px] font-bold tracking-[0.18em] uppercase ${badge.cls}`}>{badge.text}</span>
          )}

          {!soldOut && (
            <div className="absolute inset-x-3 bottom-3 z-10 flex gap-2 transition-all duration-500 ease-out [@media(hover:hover)]:translate-y-[130%] [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:translate-y-0 [@media(hover:hover)]:group-focus-within:opacity-100">
              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 inline-flex items-center justify-center gap-2 h-10 rounded-full bg-white/95 backdrop-blur text-[#221C19] text-xs font-semibold hover:bg-white transition-colors cursor-pointer"
              >
                {justAdded ? <CheckIcon /> : <CartIcon />}
                {justAdded ? 'Added' : inCart ? 'In cart' : 'Add to cart'}
              </button>
              <button
                type="button"
                onClick={handleBuy}
                className="flex-1 h-10 rounded-full bg-[#904528] text-white text-xs font-semibold hover:bg-[#7b381e] transition-colors cursor-pointer"
              >
                {t('text01', "Buy now")}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Museum label */}
      <div className="mt-4 px-1">
        <div className="flex items-baseline justify-between gap-4">
          <Link to={detailUrl} className="min-w-0">
            <h3 className="font-master-heading italic text-[1.35rem] sm:text-2xl leading-tight text-[#1C1613] group-hover:text-[#904528] transition-colors truncate">
              {art.title}
            </h3>
          </Link>
          <span className={`shrink-0 font-semibold text-[15px] ${soldOut ? 'text-[#9E948D] line-through' : 'text-[#221C19]'}`}>
            {formatPrice(art.price)}
          </span>
        </div>
        <p className="mt-1 text-[13px] text-[#6B615B] truncate">
          <span className="text-[#221C19] font-medium">{art.artist.name}</span> · {art.artist.location}
        </p>
        <p className="mt-2 flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.18em] uppercase text-[#904528]">
          {art.category}
          {art.secondHand && CONDITION_LABELS[art.condition] && (
            <>
              <span className="w-1 h-1 rounded-full bg-[#D48D3B]" />
              <span className="text-[#2F5D50] tracking-[0.12em] shrink-0">{CONDITION_LABELS[art.condition]}</span>
            </>
          )}
          <span className="w-1 h-1 rounded-full bg-[#D48D3B]" />
          <span className="text-[#9E948D] tracking-[0.12em] truncate">{art.size}</span>
        </p>
      </div>
    </article>
  )
}
