import { useSection } from '../../../context/usePublicData.js'
import { usePublicData } from '../../../context/usePublicData.js'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../animations'
import { canvasTextureStyle } from '../../../constants/canvasTexture'


const formatFrom = (n) => `from ₹${n.toLocaleString('en-IN')}`

const Arrow = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

/** Kraft-paper price tag on a string. Links to the category in the product grid. */
function PriceTag({ cat, className = '', style }) {
  return (
    <li className={`ct-tag ${className}`} style={style}>
      <div className="ct-swing relative" style={{ transformOrigin: '50% -34px' }}>
        <Link
          to={`/crafts?category=${cat.key}#products`}
          className="group relative block transition-transform duration-500 ease-out [rotate:var(--rot)] hover:[rotate:0deg] hover:-translate-y-1"
          style={{ '--rot': `${cat.rot}deg` }}
        >
          {/* String */}
          <svg className="absolute left-1/2 -translate-x-1/2 -top-[34px] w-6 h-[38px] overflow-visible pointer-events-none" viewBox="0 0 24 38" aria-hidden="true">
            <path d="M12 0 C 4 12, 20 22, 12 36" fill="none" stroke="#8C6B4F" strokeWidth="1.2" />
          </svg>
          {/* Tag body (notched top like a real price tag) */}
          <span
            className="relative block min-w-[132px] px-5 pt-6 pb-3.5 text-center bg-[#E8D2AE] shadow-[0_14px_24px_-14px_rgba(34,28,25,0.55)] transition-colors group-hover:bg-[#EFDCBC]"
            style={{ clipPath: 'polygon(22% 0, 78% 0, 100% 16%, 100% 100%, 0 100%, 0 16%)' }}
          >
            <span className="absolute left-1/2 top-2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#FFFDF9] ring-2 ring-[#C8A97E]" aria-hidden="true" />
            <span className="block font-master-heading text-[1.15rem] leading-tight text-[#1C1613] group-hover:text-[#904528] transition-colors">{cat.label}</span>
            <span className="mt-1 block text-[10.5px] font-semibold tracking-[0.14em] uppercase text-[#7A5A3E]">{formatFrom(cat.from)}</span>
          </span>
        </Link>
      </div>
    </li>
  )
}

/**
 * Shop Crafts page — hero.
 * Left: eyebrow → masked headline → copy → CTAs → stats.
 * Right: a large round pottery photo with kraft-paper price tags (the craft categories)
 * hanging around it; tags drop in, sway gently and straighten on hover.
 */
export default function CraftsHero({ isReady = true }) {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-crafts-crafts-hero')
  const { CRAFTS_HERO_IMAGE } = useSection('crafts-content').content


  // Live API records; the visual markup below is unchanged.
  const { CRAFT_CATEGORIES, CRAFTS_STATS } = usePublicData()


  const sectionRef = useRef(null)

  useGSAP(
    () => {
      if (!isReady) return
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.from('.ch-eyebrow-line', { scaleX: 0, transformOrigin: 'left center', duration: 0.8 })
        .from('.ch-eyebrow-text', { y: 14, opacity: 0, duration: 0.7 }, '-=0.5')
        .from('.ch-line', { yPercent: 115, rotateZ: 1.2, duration: 1.15, ease: 'power4.out', stagger: 0.14 }, '-=0.5')
        .from('.ch-copy', { y: 22, opacity: 0, duration: 0.8, stagger: 0.08 }, '-=0.75')
        .fromTo('.ch-circle', { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(50% at 50% 50%)', duration: 1.4, ease: 'expo.inOut' }, 0.25)
        .from('.ch-circle img', { scale: 1.35, duration: 1.8 }, '<')
        .from('.ch-ring', { rotate: -90, opacity: 0, duration: 1.6, ease: 'expo.out' }, '<0.2')
        .from('.ct-swing', { y: -60, opacity: 0, rotation: (i) => (i % 2 ? 18 : -18), duration: 1.8, ease: 'elastic.out(1, 0.45)', stagger: 0.09 }, '-=1')

      // Gentle sway once the tags have settled
      tl.add(() => {
        gsap.utils.toArray('.ct-swing').forEach((el, i) => {
          gsap.to(el, { rotation: i % 2 ? 2.5 : -2.5, duration: 2.4 + (i % 3) * 0.5, ease: 'sine.inOut', yoyo: true, repeat: -1 })
        })
      })

      // Slow spin of the dashed ring
      gsap.to('.ch-ring', { rotate: 360, duration: 60, ease: 'none', repeat: -1 })
    },
    { dependencies: [isReady], scope: sectionRef }
  )

  return (
    <section ref={sectionRef} id="crafts-hero" className="relative w-full overflow-hidden font-master-body pt-32 sm:pt-40 lg:pt-48 pb-20 sm:pb-24" style={canvasTextureStyle}>
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-10 items-center">
        {/* ============ Text ============ */}
        <div className="lg:col-span-6 relative z-10">
          <div className="flex items-center gap-3 mb-5 sm:mb-7">
            <span className="ch-eyebrow-line block w-10 sm:w-14 h-px bg-[#904528]" />
            <span className="ch-eyebrow-text text-[11px] sm:text-xs font-semibold tracking-[0.28em] uppercase text-[#904528]">{pageCopy('text01', "Shop")}<span className="ml-2 normal-case tracking-normal italic font-master-heading font-medium text-[#6B615B] text-sm">{pageCopy('text02', "— handmade crafts")}</span>
            </span>
          </div>

          <h1 className="font-master-heading font-semibold tracking-tight text-[#1C1613] leading-[1.02] text-[2.75rem] sm:text-6xl xl:text-[5.25rem]">
            <span className="block overflow-hidden pb-2">
              <span className="ch-line inline-block">{pageCopy('text03', "Made by hand,")}</span>
            </span>
            <span className="block overflow-hidden pb-2 pl-[8%] sm:pl-[12%]">
              <span className="ch-line inline-block">{pageCopy('text04', "made to ")}<em className="italic font-bold text-[#904528]">{pageCopy('text05', "keep")}</em>
                <span className="text-[#D48D3B]">.</span>
              </span>
            </span>
          </h1>

          <p className="ch-copy mt-6 max-w-md text-[15px] sm:text-base leading-relaxed text-[#5C534D]">{pageCopy('text06', "Pottery, weaves, wooden toys, brass and jewellery — made in small batches by craftspeople across India and sent straight from their workshops to your home.")}</p>

          <div className="ch-copy mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a
              href="#products"
              className="group inline-flex items-center gap-3 h-12 px-7 rounded-full bg-[#904528] text-white text-[13px] font-semibold tracking-wide shadow-[0_14px_28px_-14px_rgba(144,69,40,0.8)] hover:bg-[#7b381e] transition-colors"
            >{pageCopy('text07', "Shop crafts")}<span className="transition-transform duration-300 group-hover:translate-x-1">
                <Arrow />
              </span>
            </a>
            <Link
              to="/artists"
              className="text-[13px] font-semibold text-[#221C19] underline decoration-[#D48D3B] decoration-2 underline-offset-[6px] hover:text-[#904528] transition-colors"
            >{pageCopy('text08', "Meet the makers")}</Link>
          </div>

          <dl className="ch-copy mt-10 flex items-center divide-x divide-[#221C19]/15">
            {CRAFTS_STATS.map((s, i) => (
              <div key={s.label} className={i === 0 ? 'pr-6' : 'px-6'}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-master-heading text-3xl text-[#1C1613]">{s.value}</dd>
                <dd className="mt-1 text-[10px] font-semibold tracking-[0.2em] uppercase text-[#8C7F76]">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* ============ Image + hanging tags ============ */}
        <div className="lg:col-span-6">
          <div className="relative mx-auto w-[min(78vw,440px)] lg:w-[min(36vw,480px)]">
            {/* Dashed ring */}
            <div className="ch-ring absolute -inset-[7%] rounded-full border border-dashed border-[#904528]/30" aria-hidden="true" />
            {/* Photo */}
            <div className="ch-circle relative aspect-square rounded-full overflow-hidden bg-[#EDE7DC] shadow-[0_40px_80px_-40px_rgba(34,28,25,0.7)]">
              <img src={CRAFTS_HERO_IMAGE.src} alt={CRAFTS_HERO_IMAGE.alt} className="w-full h-full object-cover" draggable="false" />
            </div>

            {/* Tags around the photo (desktop) */}
            <ul className="hidden lg:block" aria-label="Shop by craft">
              {CRAFT_CATEGORIES.map((c) => (
                <PriceTag key={c.key} cat={c} className="absolute z-10" style={c.pos} />
              ))}
            </ul>
          </div>

          {/* Tags in a row (mobile / tablet) */}
          <ul className="lg:hidden mt-16 flex flex-wrap justify-center gap-x-4 gap-y-12" aria-label="Shop by craft">
            {CRAFT_CATEGORIES.map((c) => (
              <PriceTag key={c.key} cat={c} />
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
