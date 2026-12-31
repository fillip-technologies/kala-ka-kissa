import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../../animations'
import { useCart } from '../../../../context/useCart'
import { useChat } from '../../../../context/useChat'
import { formatPrice } from '../../../../data/artworks'
import { CONDITION_LABELS, PAINTING_CARE, PAINTING_SHIPPING, parseSize } from '../../../../data/paintings'
import { useSection } from '../../../../context/useSiteContent'
import { showComingSoon } from '../../../../shared/comingSoon'

const WALL = '#F3EEE6'

const ratioOf = (r) => {
  const [a, b] = String(r).split('/').map(Number)
  return a && b ? a / b : 0.8
}

/** The painting in a thin mat, sized to fit the stage at its true shape. Hover to magnify. */
function FramedView({ art, view }) {
  const imgRef = useRef(null)
  const r = ratioOf(art.ratio)

  const onMove = (e) => {
    const el = imgRef.current
    if (!el) return
    const rect = e.currentTarget.getBoundingClientRect()
    el.style.transformOrigin = `${((e.clientX - rect.left) / rect.width) * 100}% ${((e.clientY - rect.top) / rect.height) * 100}%`
    el.style.transform = `scale(${Math.max(view.zoom * 1.8, 2.2)})`
  }
  const onLeave = () => {
    const el = imgRef.current
    if (!el) return
    el.style.transformOrigin = view.position
    el.style.transform = `scale(${view.zoom})`
  }

  return (
    <div className="absolute inset-0 grid place-items-center" style={{ containerType: 'size' }}>
      <div
        className="pd-frame bg-white p-[3%] border border-[#ECE4D8] shadow-[0_30px_60px_-35px_rgba(34,28,25,0.45)]"
        style={{ width: `min(92cqw, calc(94cqh * ${r}))`, aspectRatio: art.ratio }}
      >
        <div className="relative w-full h-full overflow-hidden cursor-zoom-in" onMouseMove={onMove} onMouseLeave={onLeave}>
          <img
            ref={imgRef}
            src={art.image}
            alt={`${art.title} by ${art.artist.name} — ${view.label}`}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 ease-out"
            style={{ objectPosition: art.imagePosition, transform: `scale(${view.zoom})`, transformOrigin: view.position }}
            draggable="false"
          />
        </div>
      </div>
    </div>
  )
}

/** To-scale preview: the painting above a 7 ft sofa. */
function RoomView({ art }) {
  const { w, h } = parseSize(art.size)
  const WALL_IN = 130
  const fr = art.framed ? 3 : 1.5
  return (
    <div className="absolute inset-0 overflow-hidden rounded-3xl" style={{ background: WALL }}>
      <div className="absolute inset-x-0 bottom-0 h-[20%] bg-[#DDD2C2]" />
      <div
        className="absolute left-1/2 -translate-x-1/2 bottom-[50%] shadow-[0_14px_22px_-12px_rgba(34,28,25,0.5)]"
        style={{
          width: `${((w + fr * 2) / WALL_IN) * 100}%`,
          aspectRatio: `${w + fr * 2} / ${h + fr * 2}`,
          background: art.framed ? '#6B4A33' : '#FFFFFF',
          padding: `${(fr / (w + fr * 2)) * 100}%`,
        }}
      >
        <img src={art.image} alt="" className="w-full h-full object-cover" style={{ objectPosition: art.imagePosition }} draggable="false" />
      </div>
      <svg className="absolute left-1/2 -translate-x-1/2 bottom-[16%]" style={{ width: `${(84 / WALL_IN) * 100}%` }} viewBox="0 0 840 330" aria-hidden="true">
        <rect x="40" y="40" width="760" height="170" rx="40" fill="#B9A58E" />
        <rect x="0" y="120" width="120" height="170" rx="40" fill="#AD987F" />
        <rect x="720" y="120" width="120" height="170" rx="40" fill="#AD987F" />
        <rect x="90" y="170" width="660" height="110" rx="26" fill="#C4B19A" />
        <rect x="70" y="280" width="16" height="50" rx="4" fill="#6E5E4E" />
        <rect x="754" y="280" width="16" height="50" rx="4" fill="#6E5E4E" />
      </svg>
      <p className="absolute left-0 right-0 bottom-4 text-center text-[11px] text-[#6B615B]">Shown to scale above a 7 ft sofa</p>
    </div>
  )
}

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
 * Painting detail — product section (kept deliberately simple).
 * Left: the painting on a plain wall + thumbnails (incl. a to-scale wall view).
 * Right: title → artist → price → availability → buttons → details → description → shipping/care.
 */
export default function PaintingDetail({ art }) {
  const t = useSection('page-paintings-painting-detail')
  const sectionRef = useRef(null)
  // eslint-disable-next-line no-unused-vars -- kept for when Buy now goes live
  const navigate = useNavigate()
  // eslint-disable-next-line no-unused-vars -- kept for when Buy now goes live
  const { addItem, isInCart, buyNow } = useCart()
  const chat = useChat()
  const [viewIdx, setViewIdx] = useState(0)
  const [wished, setWished] = useState(false)
  const [justAdded, setJustAdded] = useState(false)
  const timerRef = useRef(null)
  useEffect(() => () => clearTimeout(timerRef.current), [])

  const soldOut = art.stock <= 0
  const inCart = isInCart(art.id)
  const view = art.views[viewIdx]

  const handleAdd = () => {
    if (soldOut) return
    addItem(art.id, art.stock)
    setJustAdded(true)
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setJustAdded(false), 1800)
  }
  const handleBuy = () => {
    if (soldOut) return
    // Checkout isn't live yet: show "Coming soon". Restore the lines below when shopping launches.
    showComingSoon()
    // if (!inCart) buyNow(art.id, 1, art.stock)
    // navigate('/checkout')
  }

  useGSAP(
    () => {
      gsap.from('.pd-stage', { opacity: 0, y: 30, duration: 0.9, ease: 'power3.out' })
      gsap.from('.pd-in', { opacity: 0, y: 20, duration: 0.7, stagger: 0.06, delay: 0.15, ease: 'power3.out' })
    },
    { scope: sectionRef }
  )
  useGSAP(
    () => {
      gsap.fromTo('.pd-view', { opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'power2.out' })
    },
    { scope: sectionRef, dependencies: [viewIdx], revertOnUpdate: false }
  )

  const details = [
    ['Style', art.category],
    ['Medium', art.medium],
    ['Size', art.size],
    ['Year', art.year],
    ['Framing', art.framed ? 'Framed, ready to hang' : 'Unframed, ships rolled'],
    ...(art.secondHand
      ? [
          ['Condition', `Pre-loved · ${CONDITION_LABELS[art.condition] || 'Good condition'}`],
          ['Authenticity', art.authenticity || 'Pre-loved, reviewed before listing'],
        ]
      : [['Authenticity', 'Signed original with certificate']]),
  ]
  // Pre-loved paintings link back to their own listing page
  const listUrl = art.secondHand ? '/paintings/pre-loved' : '/paintings'

  return (
    <section ref={sectionRef} className="w-full font-master-body bg-[#FFFDF9] pt-28 sm:pt-32 lg:pt-36 pb-20 sm:pb-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-10 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        {/* ================= Images ================= */}
        <div className="lg:col-span-7 lg:sticky lg:top-28">
          <div className="pd-stage relative w-full aspect-square lg:aspect-auto lg:h-[min(72vh,700px)]">
            <div key={viewIdx} className="pd-view absolute inset-0">
              {view.type === 'room' ? <RoomView art={art} /> : <FramedView art={art} view={view} />}
            </div>
          </div>

          <div className="mt-4 flex gap-3" role="tablist" aria-label="Painting views">
            {art.views.map((v, i) => (
              <button
                key={v.label}
                type="button"
                role="tab"
                aria-selected={i === viewIdx}
                onClick={() => setViewIdx(i)}
                className="group text-left cursor-pointer"
              >
                <span
                  className={`relative block w-16 h-16 sm:w-20 sm:h-20 overflow-hidden rounded-xl border-2 transition-colors ${
                    i === viewIdx ? 'border-[#904528]' : 'border-[#ECE4D8]'
                  } ${v.type === 'room' ? 'bg-[#F3EEE6]' : ''}`}
                >
                  {v.type === 'room' ? (
                    <svg className="absolute inset-0 m-auto w-8 h-8 text-[#8C7F76]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                      <rect x="8" y="3" width="8" height="7" />
                      <path d="M4 15h16v3H4zM3 13v5M21 13v5" />
                    </svg>
                  ) : (
                    <img src={art.image} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: art.imagePosition, transform: `scale(${v.zoom})`, transformOrigin: v.position }} draggable="false" />
                  )}
                </span>
                <span className={`mt-1.5 block text-[11px] ${i === viewIdx ? 'text-[#221C19] font-semibold' : 'text-[#8C7F76]'}`}>{v.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ================= Info ================= */}
        <div className="lg:col-span-5">
          <nav aria-label="Breadcrumb" className="pd-in text-[12px] text-[#8C7F76]">
            <Link to="/" className="hover:text-[#904528]">{t('text01', "Home")}</Link>
            <span className="mx-2">/</span>
            <Link to="/paintings" className="hover:text-[#904528]">{t('text02', "Paintings")}</Link>
            <span className="mx-2">/</span>
            {art.secondHand && (
              <>
                <Link to="/paintings/pre-loved" className="hover:text-[#904528]">Pre-loved</Link>
                <span className="mx-2">/</span>
              </>
            )}
            <Link to={`${listUrl}?style=${encodeURIComponent(art.category)}#collection`} className="hover:text-[#904528]">{art.category}</Link>
          </nav>

          <h1 className="pd-in mt-5 font-master-heading font-semibold text-[2.5rem] sm:text-5xl leading-[1.05] tracking-tight text-[#1C1613]">
            {art.title}
          </h1>
          <p className="pd-in mt-3 text-[15px] text-[#5C534D]">
            {t('text03', "by ")}<span className="font-semibold text-[#221C19]">{art.artist.name}</span>, {art.artist.location}
          </p>

          <div className="pd-in mt-8">
            <p className={`text-3xl font-semibold tracking-tight ${soldOut ? 'text-[#9E948D] line-through' : 'text-[#1C1613]'}`}>{formatPrice(art.price)}</p>
            <p className="mt-1 text-[13px] text-[#8C7F76]">{t('text04', "Inclusive of taxes · Free shipping in India")}</p>
          </div>

          <p className="pd-in mt-5 flex items-center gap-2 text-[14px] text-[#221C19]">
            <span className={`w-2 h-2 rounded-full ${soldOut ? 'bg-[#9E948D]' : 'bg-[#3E9B5B]'}`} />
            {soldOut
              ? 'Sold — this painting has found its home'
              : art.secondHand
                ? `Available · pre-loved${art.stock > 1 ? ` · ${art.stock} in stock` : ''}`
                : art.stock === 1 ? 'Available · one of a kind original' : `${art.stock} available`}
          </p>

          {/* Actions */}
          <div className="pd-in mt-7">
            {soldOut ? (
              <Link
                to="/enquire?topic=Commission%20a%20piece#enquiry-form"
                className="flex items-center justify-center h-13 py-4 rounded-full bg-[#904528] text-white text-[14px] font-semibold hover:bg-[#7b381e] transition-colors"
              >
                {t('text05', "Ask the artist for something similar")}
              </Link>
            ) : (
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={handleBuy}
                  className="flex-1 h-13 py-4 rounded-full bg-[#904528] text-white text-[14px] font-semibold hover:bg-[#7b381e] transition-colors cursor-pointer"
                >
                  {t('text06', "Buy now")}
                </button>
                <button
                  type="button"
                  onClick={handleAdd}
                  className="flex-1 h-13 py-4 rounded-full border border-[#221C19]/20 text-[#221C19] text-[14px] font-semibold hover:border-[#221C19] transition-colors cursor-pointer"
                >
                  {justAdded ? 'Added ✓' : inCart ? 'In your cart' : 'Add to cart'}
                </button>
              </div>
            )}
            <div className="mt-4 flex items-center justify-between text-[13px]">
              <button
                type="button"
                onClick={() => setWished((w) => !w)}
                aria-pressed={wished}
                className={`inline-flex items-center gap-1.5 font-medium cursor-pointer ${wished ? 'text-[#904528]' : 'text-[#5C534D] hover:text-[#221C19]'}`}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill={wished ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
                </svg>
                {wished ? 'Saved' : 'Save'}
              </button>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => chat?.openProductChat({ productType: 'painting', productId: art.slug || art.id })}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F7F2EA] border border-[#E8DDCF] text-[12.5px] font-semibold text-[#904528] hover:bg-[#904528] hover:text-white transition-colors cursor-pointer"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                  Chat with Seller
                </button>
                <Link to="/enquire?topic=Buying%20artwork#enquiry-form" className="font-medium text-[#5C534D] underline underline-offset-4 hover:text-[#904528]">
                  {t('text07', "Ask a question")}
                </Link>
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="pd-in mt-10">
            <h2 className="font-master-body text-[12px] font-semibold tracking-[0.2em] uppercase text-[#8C7F76]">{t('text08', "Details")}</h2>
            <dl className="mt-3 divide-y divide-[#E6DED2] border-y border-[#E6DED2]">
              {details.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-6 py-3 text-[14px]">
                  <dt className="text-[#8C7F76]">{k}</dt>
                  <dd className="text-right text-[#221C19]">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Description */}
          <div className="pd-in mt-10">
            <h2 className="font-master-body text-[12px] font-semibold tracking-[0.2em] uppercase text-[#8C7F76]">{t('text09', "About this painting")}</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#4F4640]">{art.description}</p>
          </div>

          <div className="pd-in mt-8">
            <Accordion
              items={[
                { title: 'Shipping & returns', lines: PAINTING_SHIPPING },
                { title: 'Caring for your painting', lines: PAINTING_CARE },
              ]}
            />
          </div>

          <p className="pd-in mt-6 text-[13px] text-[#8C7F76]">
            {art.secondHand
              ? 'Pre-loved · Reviewed by Kala Ka Kissa before listing · Insured delivery'
              : t('text10', "Certificate of authenticity · Insured delivery · 7-day returns")}
          </p>
        </div>
      </div>
    </section>
  )
}
