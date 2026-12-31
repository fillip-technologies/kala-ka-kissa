import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../../animations'
import { useCart } from '../../../../context/useCart'
import { useChat } from '../../../../context/useChat'
import { formatPrice } from '../../../../data/artworks'
import { CRAFT_SHIPPING } from '../../../../data/crafts'
import { useSection } from '../../../../context/useSiteContent'
import { showComingSoon } from '../../../../shared/comingSoon'

const STAGE_BG = '#F3EEE6'

function Accordion({ items }) {
  const [open, setOpen] = useState(-1)
  return (
    <ul className="border-t border-[#E6DED2]">
      {items.map((it, i) => {
        const isOpen = open === i
        return (
          <li key={it.title} className="border-b border-[#E6DED2]">
            <button
              type="button"
              onClick={() => setOpen(isOpen ? -1 : i)}
              aria-expanded={isOpen}
              className="w-full flex items-center justify-between py-4 text-left text-[15px] font-semibold text-[#221C19] cursor-pointer"
            >
              {it.title}
              <span className={`text-xl leading-none text-[#904528] transition-transform duration-300 ${isOpen ? 'rotate-45' : ''}`} aria-hidden="true">
                +
              </span>
            </button>
            <div className={`grid transition-[grid-template-rows] duration-400 ease-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
              <div className="overflow-hidden">
                <ul className="pb-5 space-y-2 text-[14px] leading-relaxed text-[#5C534D]">
                  {it.lines.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

/**
 * Craft product page — product section (kept simple, same order as the painting page).
 * Left: product photo + thumbnails (hover to zoom). Right: title → maker → price → stock →
 * quantity + Buy now / Add to cart → made-by → details → description → shipping/care.
 */
export default function CraftDetail({ product }) {
  const t = useSection('page-crafts-craft-detail')
  const sectionRef = useRef(null)
  const imgRef = useRef(null)
  // eslint-disable-next-line no-unused-vars -- kept for when Buy now goes live
  const navigate = useNavigate()
  // eslint-disable-next-line no-unused-vars -- kept for when Buy now goes live
  const { addItem, buyNow } = useCart()
  const chat = useChat()
  const [viewIdx, setViewIdx] = useState(0)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const [wished, setWished] = useState(false)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  const soldOut = product.stock <= 0
  const lowStock = !soldOut && product.stock <= 3
  const view = product.views[viewIdx]
  const maxQty = Math.max(1, Math.min(product.stock, 10))

  const addToCart = () => {
    for (let i = 0; i < qty; i += 1) addItem(product.id, product.stock)
  }
  const handleAdd = () => {
    if (soldOut) return
    addToCart()
    setAdded(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setAdded(false), 1800)
  }
  const handleBuy = () => {
    if (soldOut) return
    // Checkout isn't live yet: show "Coming soon". Restore the lines below when shopping launches.
    showComingSoon()
    // buyNow(product.id, qty, product.stock)
    // navigate('/checkout')
  }

  // Hover magnifier on the main photo
  const onMove = (e) => {
    const el = imgRef.current
    if (!el) return
    const r = e.currentTarget.getBoundingClientRect()
    el.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`
    el.style.transform = `scale(${view.zoom * 1.8})`
  }
  const onLeave = () => {
    const el = imgRef.current
    if (!el) return
    el.style.transformOrigin = view.origin
    el.style.transform = `scale(${view.zoom})`
  }

  useGSAP(
    () => {
      gsap.from('.cd-stage', { opacity: 0, y: 30, duration: 0.9, ease: 'power3.out' })
      gsap.from('.cd-in', { opacity: 0, y: 20, duration: 0.7, stagger: 0.06, delay: 0.15, ease: 'power3.out' })
    },
    { scope: sectionRef }
  )
  useGSAP(
    () => {
      gsap.fromTo('.cd-view', { opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'power2.out' })
    },
    { scope: sectionRef, dependencies: [viewIdx], revertOnUpdate: false }
  )

  const details = [
    ['Category', product.categoryLabel],
    ['Material', product.material],
    ['Size', product.size],
    ['Made in', product.maker.location],
    ['Made by', product.maker.name],
  ]

  return (
    <section ref={sectionRef} className="w-full font-master-body bg-[#FFFDF9] pt-28 sm:pt-32 lg:pt-40 pb-20 sm:pb-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-10 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        {/* ================= Images ================= */}
        <div className="lg:col-span-7 lg:sticky lg:top-28">
          <div className="cd-stage relative aspect-square rounded-3xl overflow-hidden cursor-zoom-in" style={{ background: STAGE_BG }} onMouseMove={onMove} onMouseLeave={onLeave}>
            <div key={viewIdx} className="cd-view absolute inset-0 overflow-hidden">
              <img
                ref={imgRef}
                src={product.image}
                alt={`${product.title} — ${view.label}`}
                className={`w-full h-full object-cover transition-transform duration-300 ease-out ${soldOut ? 'grayscale-[50%]' : ''}`}
                style={{ objectPosition: view.position, transform: `scale(${view.zoom})`, transformOrigin: view.origin }}
                draggable="false"
              />
            </div>
          </div>

          <div className="mt-4 flex gap-3" role="tablist" aria-label="Product photos">
            {product.views.map((v, i) => (
              <button key={v.label} type="button" role="tab" aria-selected={i === viewIdx} onClick={() => setViewIdx(i)} className="text-left cursor-pointer">
                <span
                  className={`relative block w-16 h-16 sm:w-20 sm:h-20 overflow-hidden rounded-xl border-2 transition-colors ${i === viewIdx ? 'border-[#904528]' : 'border-[#ECE4D8]'}`}
                  style={{ background: STAGE_BG }}
                >
                  <img
                    src={product.image}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover"
                    style={{ objectPosition: v.position, transform: `scale(${v.zoom})`, transformOrigin: v.origin }}
                    draggable="false"
                  />
                </span>
                <span className={`mt-1.5 block text-[11px] ${i === viewIdx ? 'text-[#221C19] font-semibold' : 'text-[#8C7F76]'}`}>{v.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ================= Info ================= */}
        <div className="lg:col-span-5">
          <nav aria-label="Breadcrumb" className="cd-in text-[12px] text-[#8C7F76]">
            <Link to="/" className="hover:text-[#904528]">{t('text01', "Home")}</Link>
            <span className="mx-2">/</span>
            <Link to="/crafts" className="hover:text-[#904528]">{t('text02', "Crafts")}</Link>
            <span className="mx-2">/</span>
            <Link to={`/crafts?category=${product.category}#products`} className="hover:text-[#904528]">{product.categoryLabel}</Link>
          </nav>

          <h1 className="cd-in mt-5 font-master-heading font-semibold text-[2.4rem] sm:text-5xl leading-[1.05] tracking-tight text-[#1C1613]">{product.title}</h1>
          <p className="cd-in mt-3 text-[15px] text-[#5C534D]">
            {t('text03', "by")}{' '}
            <Link to={`/artists/${product.maker.slug}`} className="font-semibold text-[#221C19] hover:text-[#904528]">
              {product.maker.name}
            </Link>
            , {product.maker.location}
          </p>

          <div className="cd-in mt-8">
            <p className={`text-3xl font-semibold tracking-tight ${soldOut ? 'text-[#9E948D] line-through' : 'text-[#1C1613]'}`}>{formatPrice(product.price)}</p>
            <p className="mt-1 text-[13px] text-[#8C7F76]">{t('text04', "Inclusive of taxes · Free shipping above ₹999")}</p>
          </div>

          <p className="cd-in mt-5 flex items-center gap-2 text-[14px] text-[#221C19]">
            <span className={`w-2 h-2 rounded-full ${soldOut ? 'bg-[#9E948D]' : lowStock ? 'bg-[#D48D3B]' : 'bg-[#3E9B5B]'}`} />
            {soldOut ? 'Sold out — more are being made' : lowStock ? `Only ${product.stock} left in stock` : 'In stock, ready to ship'}
          </p>

          {/* Quantity + actions */}
          <div className="cd-in mt-7">
            {soldOut ? (
              <Link
                to="/enquire?topic=Buying%20artwork#enquiry-form"
                className="flex items-center justify-center py-4 rounded-full bg-[#904528] text-white text-[14px] font-semibold hover:bg-[#7b381e] transition-colors"
              >
                {t('text05', "Tell me when it's back")}
              </Link>
            ) : (
              <>
                <div className="flex items-center gap-4">
                  <span className="text-[13px] font-semibold text-[#221C19]">{t('text06', "Quantity")}</span>
                  <div className="inline-flex items-center h-11 rounded-full border border-[#221C19]/15">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      disabled={qty <= 1}
                      aria-label="Decrease quantity"
                      className="w-11 h-full text-lg text-[#221C19] disabled:text-[#CFC3B4] cursor-pointer disabled:cursor-not-allowed"
                    >
                      −
                    </button>
                    <span className="w-8 text-center text-[15px] font-semibold tabular-nums" aria-live="polite">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                      disabled={qty >= maxQty}
                      aria-label="Increase quantity"
                      className="w-11 h-full text-lg text-[#221C19] disabled:text-[#CFC3B4] cursor-pointer disabled:cursor-not-allowed"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="mt-5 flex flex-col sm:flex-row gap-3">
                  <button type="button" onClick={handleBuy} className="flex-1 py-4 rounded-full bg-[#904528] text-white text-[14px] font-semibold hover:bg-[#7b381e] transition-colors cursor-pointer">
                    {t('text07', "Buy now")}
                  </button>
                  <button
                    type="button"
                    onClick={handleAdd}
                    className="flex-1 py-4 rounded-full border border-[#221C19]/20 text-[#221C19] text-[14px] font-semibold hover:border-[#221C19] transition-colors cursor-pointer"
                  >
                    {added ? `Added ${qty} ✓` : 'Add to cart'}
                  </button>
                </div>
              </>
            )}
            <div className="mt-4 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setWished((w) => !w)}
                aria-pressed={wished}
                className={`inline-flex items-center gap-1.5 text-[13px] font-medium cursor-pointer ${wished ? 'text-[#904528]' : 'text-[#5C534D] hover:text-[#221C19]'}`}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill={wished ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
                </svg>
                {wished ? 'Saved' : 'Save'}
              </button>
              <button
                type="button"
                onClick={() => chat?.openProductChat({ productType: 'craft', productId: product.slug || product.id })}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F7F2EA] border border-[#E8DDCF] text-[12.5px] font-semibold text-[#904528] hover:bg-[#904528] hover:text-white transition-colors cursor-pointer"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                Chat with Seller
              </button>
            </div>
          </div>

          {/* Made by */}
          <Link
            to={`/artists/${product.maker.slug}`}
            className="cd-in group mt-8 flex items-center justify-between gap-4 py-4 border-y border-[#E6DED2]"
          >
            <span>
              <span className="block text-[11px] font-semibold tracking-[0.2em] uppercase text-[#8C7F76]">{t('text08', "Made by")}</span>
              <span className="block mt-0.5 font-master-heading text-xl text-[#1C1613] group-hover:text-[#904528] transition-colors">{product.maker.name}</span>
            </span>
            <span className="text-[13px] font-semibold text-[#221C19] group-hover:text-[#904528]">{t('text09', "View profile →")}</span>
          </Link>

          {/* Details */}
          <div className="cd-in mt-10">
            <h2 className="font-master-body text-[12px] font-semibold tracking-[0.2em] uppercase text-[#8C7F76]">{t('text10', "Details")}</h2>
            <dl className="mt-3 divide-y divide-[#E6DED2] border-y border-[#E6DED2]">
              {details.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-6 py-3 text-[14px]">
                  <dt className="text-[#8C7F76]">{k}</dt>
                  <dd className="text-right text-[#221C19]">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="cd-in mt-10">
            <h2 className="font-master-body text-[12px] font-semibold tracking-[0.2em] uppercase text-[#8C7F76]">{t('text11', "About this piece")}</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#4F4640]">{product.description}</p>
          </div>

          <div className="cd-in mt-8">
            <Accordion
              items={[
                { title: 'Shipping & returns', lines: CRAFT_SHIPPING },
                { title: 'Caring for it', lines: product.care },
              ]}
            />
          </div>

          <p className="cd-in mt-6 text-[13px] text-[#8C7F76]">{t('text12', "Handmade in India · Secure payments · 7-day returns")}</p>
        </div>
      </div>
    </section>
  )
}
