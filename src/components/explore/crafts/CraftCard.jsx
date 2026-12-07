import { useSection } from '../../../context/usePublicData.js'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../../../context/useCart'
import { formatPrice } from '../../../data/artworks'

/**
 * Simple craft product card: photo, name, maker, price and Add to cart.
 * Badge: Sold out → Only N left (≤3) → New.
 */
export default function CraftCard({ product }) {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-crafts-craft-card')


  const { addItem, isInCart } = useCart()
  const [added, setAdded] = useState(false)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  const url = `/crafts/${product.slug}`
  const soldOut = product.stock <= 0
  const inCart = isInCart(product.id)
  const { crop } = product

  const add = () => {
    if (soldOut) return
    addItem(product.id, product.stock)
    setAdded(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setAdded(false), 1600)
  }

  let badge = null
  if (soldOut) badge = { text: 'Sold out', cls: 'bg-[#221C19] text-white' }
  else if (product.stock <= 3) badge = { text: `Only ${product.stock} left`, cls: 'bg-[#904528] text-white' }
  else if (product.isNew) badge = { text: 'New', cls: 'bg-[#FFFDF9] text-[#221C19]' }

  return (
    <article className="cp-card group font-master-body">
      <Link to={url} className="relative block aspect-square rounded-2xl overflow-hidden bg-[#F3EEE6]" aria-label={`View ${product.title}`}>
        <span className="absolute inset-0 overflow-hidden">
          <img
            src={product.image}
            alt=""
            loading="lazy"
            className={`w-full h-full object-cover transition-transform duration-700 ease-out ${soldOut ? 'grayscale-[60%] opacity-80' : ''}`}
            style={{ objectPosition: crop.position, transform: `scale(${crop.zoom})`, transformOrigin: crop.origin }}
            draggable="false"
          />
        </span>
        <span className="absolute inset-0 bg-[#1C1613]/0 group-hover:bg-[#1C1613]/5 transition-colors" />
        {badge && <span className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-[0.14em] uppercase ${badge.cls}`}>{badge.text}</span>}
      </Link>

      <div className="mt-3.5 px-0.5">
        <h3 className="font-master-heading text-[1.15rem] sm:text-xl leading-tight text-[#1C1613] truncate">
          <Link to={url} className="hover:text-[#904528] transition-colors">
            {product.title}
          </Link>
        </h3>
        <p className="mt-1 text-[12.5px] text-[#8C7F76] truncate">{pageCopy('text01', "by ")}{product.maker.name}</p>

        <div className="mt-3 flex items-center justify-between gap-3">
          <span className={`text-[15px] font-semibold ${soldOut ? 'text-[#9E948D] line-through' : 'text-[#221C19]'}`}>{formatPrice(product.price)}</span>
          <button
            type="button"
            onClick={add}
            disabled={soldOut}
            className={`shrink-0 inline-flex items-center gap-1.5 h-9 px-3.5 sm:px-4 rounded-full text-[12px] font-semibold whitespace-nowrap transition-colors cursor-pointer disabled:cursor-not-allowed ${
              soldOut
                ? 'bg-[#EDE7DC] text-[#9E948D]'
                : added || inCart
                  ? 'bg-[#221C19] text-white'
                  : 'border border-[#221C19]/20 text-[#221C19] hover:bg-[#904528] hover:border-[#904528] hover:text-white'
            }`}
          >
            {soldOut ? 'Sold out' : added ? 'Added ✓' : inCart ? 'In cart' : (
              <>
                <span className="sm:hidden">{pageCopy('text02', "Add")}</span>
                <span className="hidden sm:inline">{pageCopy('text03', "Add to cart")}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  )
}
