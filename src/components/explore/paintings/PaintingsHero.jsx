import { useSection } from '../../../context/usePublicData.js'
import { usePublicData } from '../../../context/usePublicData.js'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../animations'
import { canvasTextureStyle } from '../../../constants/canvasTexture'


const formatPrice = (n) => `₹${n.toLocaleString('en-IN')}`

// Frame finishes: outer moulding + inner lip colour
const FINISH = {
  wood: { outer: 'linear-gradient(135deg, #6B4226 0%, #9A6B43 45%, #5A361E 100%)', lip: '#3F2616' },
  gold: { outer: 'linear-gradient(135deg, #B8893A 0%, #E6C27A 40%, #A47528 75%, #D9B15F 100%)', lip: '#7A5418' },
  black: { outer: 'linear-gradient(135deg, #2A2420 0%, #4A403A 50%, #1E1916 100%)', lip: '#0F0C0A' },
}

const Arrow = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

/** One framed painting hanging from a nail by a string. */
function HangingFrame({ item }) {
  const { art, ratio, rot, frame, light } = item
  const finish = FINISH[frame]

  return (
    <div className="gf-swing relative" style={{ transformOrigin: '50% -44px' }}>
      <Link
        to={`/paintings/${art.slug}`}
        className="gf-tilt group relative block [rotate:var(--rot)] hover:[rotate:0deg] hover:-translate-y-1.5 transition-transform duration-500 ease-out"
        style={{ '--rot': `${rot}deg` }}
        aria-label={`${art.title} by ${art.artist.name}, ${formatPrice(art.price)}`}
      >
        {/* String + nail */}
        <svg className="gf-string absolute left-0 -top-[44px] w-full h-[46px] overflow-visible pointer-events-none" viewBox="0 0 100 46" preserveAspectRatio="none" aria-hidden="true">
          <path d="M18 46 L50 2 L82 46" fill="none" stroke="#6B5A4C" strokeWidth="0.9" vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="absolute left-1/2 -top-[48px] -translate-x-1/2 w-2 h-2 rounded-full bg-[#8C7A6A] shadow-[0_1px_1px_rgba(0,0,0,0.35)]" aria-hidden="true" />

        {/* Warm wall-light behind the frame */}
        <span
          className={`absolute -inset-[30%] -z-10 rounded-full transition-opacity duration-500 pointer-events-none ${light ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
          style={{ background: 'radial-gradient(closest-side, rgba(255,214,150,0.45), rgba(255,214,150,0) 75%)' }}
          aria-hidden="true"
        />

        {/* Moulding → mat → painting */}
        <span
          className="block p-[7px] shadow-[0_26px_40px_-22px_rgba(34,28,25,0.75),0_4px_10px_-4px_rgba(34,28,25,0.35)]"
          style={{ background: finish.outer }}
        >
          <span className="block p-[1.5px]" style={{ background: finish.lip }}>
            <span className="block bg-[#FBF8F2] p-[9%] shadow-[inset_0_2px_6px_rgba(0,0,0,0.18)]">
              <span className="relative block overflow-hidden shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]" style={{ aspectRatio: ratio }}>
                <img
                  src={art.image}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-110"
                  style={{ objectPosition: art.imagePosition }}
                  draggable="false"
                />
                {/* Glass sheen */}
                <span className="absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-transparent pointer-events-none" />
              </span>
            </span>
          </span>
        </span>

        {/* Museum label — always on mobile, on hover for desktop */}
        <span className="gf-label mt-3 lg:mt-0 lg:absolute lg:left-1/2 lg:top-full lg:-translate-x-1/2 lg:translate-y-1 block w-full lg:w-max lg:max-w-[220px] bg-[#FFFDF9] px-3 py-2 shadow-[0_10px_24px_-14px_rgba(34,28,25,0.6)] border border-[#E8DDCF] lg:opacity-0 lg:group-hover:opacity-100 lg:group-hover:translate-y-3 transition-all duration-300">
          <span className="block font-master-heading italic text-[14px] leading-tight text-[#1C1613] truncate">{art.title}</span>
          <span className="mt-0.5 flex items-center justify-between gap-4 text-[11px] text-[#6B615B]">
            <span className="truncate">{art.artist.name}</span>
            <span className="font-semibold text-[#904528] whitespace-nowrap">{formatPrice(art.price)}</span>
          </span>
        </span>
      </Link>
    </div>
  )
}

/**
 * Paintings shop page — hero ("salon wall").
 * A centred title plaque with framed paintings hung around it. Frames drop onto their nails
 * and swing to rest, then sway gently; the wall follows the mouse (depth parallax).
 * Mobile/tablet: headline first, frames as a swipeable row.
 */
export default function PaintingsHero({ isReady = true }) {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-paintings-paintings-hero')


  // Live API records; the visual markup below is unchanged.
  const { PAINTINGS_HERO_FRAMES, PAINTINGS_STATS, PAINTING_STYLES } = usePublicData()


  const sectionRef = useRef(null)

  useGSAP(
    () => {
      if (!isReady) return
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

      tl.from('.gh-eyebrow > *', { y: 14, opacity: 0, duration: 0.7, stagger: 0.08 })
        .from('.gh-line', { yPercent: 115, rotateZ: 1.2, duration: 1.15, ease: 'power4.out', stagger: 0.14 }, '-=0.4')
        .from('.gh-copy', { y: 22, opacity: 0, duration: 0.8, stagger: 0.08 }, '-=0.7')
        .from('.gh-chip', { y: 14, opacity: 0, duration: 0.5, stagger: 0.04 }, '-=0.5')

      const mm = gsap.matchMedia()

      mm.add('(min-width: 1024px)', () => {
        // Frames drop onto their nails and swing to rest
        tl.from(
          '.gf-swing',
          {
            y: -140,
            opacity: 0,
            rotation: (i) => (i % 2 ? 14 : -14),
            duration: 2,
            ease: 'elastic.out(1, 0.4)',
            stagger: { each: 0.12, from: 'random' },
          },
          0.35
        )
        tl.from('.gh-stat', { y: 16, opacity: 0, duration: 0.6, stagger: 0.08 }, '-=1.2')

        // Gentle idle sway once they've settled
        tl.add(() => {
          gsap.utils.toArray('.gf-swing').forEach((el, i) => {
            gsap.to(el, { rotation: i % 2 ? 0.8 : -0.8, duration: 2.6 + i * 0.3, ease: 'sine.inOut', yoyo: true, repeat: -1 })
          })
        })

        // Depth parallax with the mouse
        const movers = gsap.utils.toArray('.gf-pos').map((el) => ({
          depth: Number(el.dataset.depth || 1),
          x: gsap.quickTo(el, 'x', { duration: 1, ease: 'power3.out' }),
          y: gsap.quickTo(el, 'y', { duration: 1, ease: 'power3.out' }),
        }))
        const onMove = (e) => {
          const px = e.clientX / window.innerWidth - 0.5
          const py = e.clientY / window.innerHeight - 0.5
          movers.forEach((m) => {
            m.x(px * -26 * m.depth)
            m.y(py * -18 * m.depth)
          })
        }
        window.addEventListener('mousemove', onMove)
        return () => window.removeEventListener('mousemove', onMove)
      })

      mm.add('(max-width: 1023px)', () => {
        tl.from('.gf-swing', { y: -60, opacity: 0, rotation: -8, duration: 1.4, ease: 'elastic.out(1, 0.5)', stagger: 0.1 }, '-=0.4')
      })
    },
    { dependencies: [isReady], scope: sectionRef }
  )

  return (
    <section
      ref={sectionRef}
      id="paintings-hero"
      className="relative w-full overflow-hidden pt-32 sm:pt-36 lg:pt-36 pb-14 sm:pb-16"
      style={canvasTextureStyle}
    >
      {/* Soft lighting from above */}
      <div
        className="absolute inset-x-0 top-0 h-[70%] pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 60% 70% at 50% 0%, rgba(255,250,240,0.85), rgba(255,250,240,0) 70%)' }}
        aria-hidden="true"
      />

      <div className="relative max-w-[1440px] mx-auto lg:h-[720px] xl:h-[760px]">
        {/* ============ Title plaque ============ */}
        <div className="relative z-10 px-6 sm:px-10 lg:px-0 lg:absolute lg:left-1/2 lg:top-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:w-[440px] xl:w-[540px] text-center">
          <div className="gh-eyebrow flex items-center justify-center gap-3 mb-5 sm:mb-7">
            <span className="block w-8 sm:w-12 h-px bg-[#904528]" />
            <span className="text-[11px] sm:text-xs font-semibold tracking-[0.28em] uppercase text-[#904528]">{pageCopy('text01', "Shop")}<span className="ml-2 normal-case tracking-normal italic font-master-heading font-medium text-[#6B615B] text-sm">{pageCopy('text02', "— original paintings")}</span>
            </span>
            <span className="block w-8 sm:w-12 h-px bg-[#904528]" />
          </div>

          <h1 className="font-master-heading font-semibold tracking-tight text-[#1C1613] leading-[1.02] text-[2.75rem] sm:text-6xl lg:text-[3.6rem] xl:text-[4.6rem]">
            <span className="block overflow-hidden pb-2">
              <span className="gh-line inline-block">{pageCopy('text03', "Paintings with")}</span>
            </span>
            <span className="block overflow-hidden pb-2">
              <span className="gh-line inline-block">
                a <em className="italic font-bold text-[#904528]">{pageCopy('text04', "kissa")}</em>
                <span className="text-[#D48D3B]">.</span>
              </span>
            </span>
          </h1>

          <p className="gh-copy mt-5 sm:mt-6 max-w-md mx-auto text-[15px] sm:text-base leading-relaxed text-[#5C534D]">{pageCopy('text05', "Original, handmade paintings — Madhubani to contemporary — straight from the artists who made them. Every piece is one of one.")}</p>

          <div className="gh-copy mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
            <Link
              to="/paintings#collection"
              className="group inline-flex items-center gap-3 h-12 px-7 rounded-full bg-[#904528] text-white text-[13px] font-semibold tracking-wide shadow-[0_14px_28px_-14px_rgba(144,69,40,0.8)] hover:bg-[#7b381e] transition-colors"
            >{pageCopy('text06', "Shop paintings")}<span className="transition-transform duration-300 group-hover:translate-x-1">
                <Arrow size={16} />
              </span>
            </Link>
            <Link
              to="/enquire?topic=Commission%20a%20piece#enquiry-form"
              className="text-[13px] font-semibold text-[#221C19] underline decoration-[#D48D3B] decoration-2 underline-offset-[6px] hover:text-[#904528] transition-colors"
            >{pageCopy('text07', "Commission a painting")}</Link>
          </div>

          {/* Stats (desktop) */}
          <dl className="hidden lg:flex mt-9 items-center justify-center divide-x divide-[#221C19]/15">
            {PAINTINGS_STATS.map((s) => (
              <div key={s.label} className="gh-stat px-6 text-center">
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-master-heading text-2xl text-[#1C1613]">{s.value}</dd>
                <dd className="mt-0.5 text-[10px] font-semibold tracking-[0.2em] uppercase text-[#8C7F76]">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* ============ Hanging frames ============ */}
        <ul className="relative mt-16 lg:mt-0 lg:static flex lg:block gap-6 overflow-x-auto lg:overflow-visible snap-x snap-mandatory px-6 sm:px-10 lg:px-0 pt-14 pb-4 lg:p-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {PAINTINGS_HERO_FRAMES.map((item, i) => (
            <li
              key={i}
              data-depth={item.depth}
              className={`gf-pos shrink-0 snap-center w-[58vw] max-w-[240px] sm:w-[220px] lg:w-auto lg:max-w-none lg:absolute ${item.xlOnly ? 'lg:hidden xl:block' : ''}`}
              style={{
                ...item.pos,
                '--w': `clamp(${item.w * 9}px, ${item.w}vw, ${item.w * 15}px)`,
              }}
            >
              <div className="lg:w-[var(--w)]">
                <HangingFrame item={item} />
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* ============ Browse by style ============ */}
      <div className="relative mt-10 lg:mt-4 px-6 sm:px-10">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
          <span className="gh-chip shrink-0 text-[11px] font-semibold tracking-[0.24em] uppercase text-[#8C7F76]">{pageCopy('text08', "Browse by style")}</span>
          <ul className="flex flex-wrap justify-center gap-2">
            {PAINTING_STYLES.map((s) => (
              <li key={s} className="gh-chip">
                <Link
                  to={`/paintings?style=${encodeURIComponent(s)}#collection`}
                  className="inline-flex items-center h-9 px-4 rounded-full bg-[#FFFDF9]/80 border border-[#E3D7C6] text-[12.5px] font-medium text-[#4F4640] hover:bg-[#221C19] hover:border-[#221C19] hover:text-white transition-colors"
                >
                  {s}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
