import { useSection } from '../../../context/usePublicData.js'
import { usePublicData } from '../../../context/usePublicData.js'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../animations'


const BG = '#FFFDF9'

const Arrow = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

// Deal artists into columns: col 0 gets 0,3,6 … col 1 gets 1,4,7 … col 2 gets 2,5
const columnsOf = (list, n) => Array.from({ length: n }, (_, c) => list.filter((_, i) => i % n === c))

// Each column: direction + speed (seconds for one full loop)
const COLUMN_MOTION = [
  { dir: 'up', speed: 38 },
  { dir: 'down', speed: 46 },
  { dir: 'up', speed: 34 },
]

/** Portrait card with the artist's name over the image. */
function PortraitCard({ artist, hidden }) {
  return (
    <li aria-hidden={hidden || undefined}>
      <Link
        to={`/artists/${artist.slug}`}
        tabIndex={hidden ? -1 : 0}
        className="group relative block aspect-[3/4] rounded-[22px] overflow-hidden bg-[#EDE7DC]"
        aria-label={hidden ? undefined : `${artist.name}, ${artist.discipline} from ${artist.location}`}
      >
        <img
          src={artist.portrait}
          alt=""
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.08]"
          style={{ objectPosition: artist.position }}
          draggable="false"
        />
        <span className="absolute inset-0 bg-gradient-to-t from-[#1C1613]/90 via-[#1C1613]/35 via-40% to-transparent" />
        <span className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-white">
          <span className="block text-[9.5px] sm:text-[10.5px] font-semibold tracking-[0.22em] uppercase text-[#F0B877]">{artist.discipline}</span>
          <span className="mt-1 block font-master-heading text-[1.15rem] sm:text-[1.45rem] leading-tight">{artist.name}</span>
          <span className="mt-0.5 block text-[11.5px] text-white/70 truncate">{artist.location}</span>
        </span>
      </Link>
    </li>
  )
}

/** One endlessly scrolling column (list is doubled so the loop is seamless). Hover pauses it. */
function PortraitColumn({ items, dir, speed, delay = 0, className = '' }) {
  return (
    <div className={`ah3-col relative h-full overflow-hidden ${className}`}>
      <ul
        className="flex flex-col gap-5 will-change-transform hover:[animation-play-state:paused]"
        style={{ animation: `ah3-${dir} ${speed}s linear ${delay}s infinite` }}
      >
        {[...items, ...items].map((a, i) => (
          <PortraitCard key={`${a.id}-${i}`} artist={a} hidden={i >= items.length} />
        ))}
      </ul>
    </div>
  )
}

/**
 * Artist Profiles page — hero.
 * Left: eyebrow → masked headline → copy → CTAs → stats.
 * Right: a wall of artist portraits in three endlessly scrolling columns (middle one runs the
 * other way). Hover pauses a column; columns rise in on load. Mobile: two columns under the text.
 */
export default function ArtistsHero({ isReady = true }) {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-artists-artists-hero')


  // Live API records; the visual markup below is unchanged.
  const { ARTISTS_HERO_RING, ARTISTS_STATS } = usePublicData()
  const COLUMNS = columnsOf(ARTISTS_HERO_RING, 3)

  const sectionRef = useRef(null)

  useGSAP(
    () => {
      if (!isReady) return
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.from('.ah3-eyebrow-line', { scaleX: 0, transformOrigin: 'left center', duration: 0.8 })
        .from('.ah3-eyebrow-text', { y: 14, opacity: 0, duration: 0.7 }, '-=0.5')
        .from('.ah3-line', { yPercent: 115, rotateZ: 1.2, duration: 1.15, ease: 'power4.out', stagger: 0.14 }, '-=0.5')
        .from('.ah3-copy', { y: 22, opacity: 0, duration: 0.8, stagger: 0.08 }, '-=0.75')
        .from('.ah3-col', { yPercent: 18, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: 0.12 }, 0.2)
    },
    { dependencies: [isReady], scope: sectionRef }
  )

  return (
    <section ref={sectionRef} id="artists-hero" className="relative w-full overflow-hidden font-master-body" style={{ backgroundColor: BG }}>
      <style>{`
        @keyframes ah3-up { from { transform: translateY(0) } to { transform: translateY(calc(-50% - 0.625rem)) } }
        @keyframes ah3-down { from { transform: translateY(calc(-50% - 0.625rem)) } to { transform: translateY(0) } }
        @media (prefers-reduced-motion: reduce) { .ah3-col ul { animation: none !important } }
      `}</style>

      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center pt-32 sm:pt-40 lg:pt-32 pb-16 lg:pb-12">
        {/* ============ Text ============ */}
        <div className="lg:col-span-5 relative z-10">
          <div className="flex items-center gap-3 mb-5 sm:mb-7">
            <span className="ah3-eyebrow-line block w-10 sm:w-14 h-px bg-[#904528]" />
            <span className="ah3-eyebrow-text text-[11px] sm:text-xs font-semibold tracking-[0.28em] uppercase text-[#904528]">{pageCopy('text01', "Artist Profiles")}<span className="ml-2 normal-case tracking-normal italic font-master-heading font-medium text-[#6B615B] text-sm">{pageCopy('text02', "— the makers")}</span>
            </span>
          </div>

          <h1 className="font-master-heading font-semibold tracking-tight text-[#1C1613] leading-[1.02] text-[2.75rem] sm:text-6xl lg:text-[3.8rem] xl:text-[4.6rem]">
            <span className="block overflow-hidden pb-2">
              <span className="ah3-line inline-block">{pageCopy('text03', "The hands")}</span>
            </span>
            <span className="block overflow-hidden pb-2 pl-[8%] sm:pl-[12%]">
              <span className="ah3-line inline-block">{pageCopy('text04', "behind the ")}<em className="italic font-bold text-[#904528]">{pageCopy('text05', "kissa")}</em>
                <span className="text-[#D48D3B]">.</span>
              </span>
            </span>
          </h1>

          <p className="ah3-copy mt-6 max-w-md text-[15px] sm:text-base leading-relaxed text-[#6B615B]">{pageCopy('text06', "Painters, potters, dancers and singers from across India. Meet them, follow their work and buy straight from the people who make it.")}</p>

          <div className="ah3-copy mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a
              href="#directory"
              className="group inline-flex items-center gap-3 h-12 px-7 rounded-full bg-[#904528] text-white text-[13px] font-semibold tracking-wide shadow-[0_14px_28px_-14px_rgba(144,69,40,0.8)] hover:bg-[#7b381e] transition-colors"
            >{pageCopy('text07', "Meet the artists")}<span className="transition-transform duration-300 group-hover:translate-x-1">
                <Arrow />
              </span>
            </a>
            <Link
              to="/signup"
              className="text-[13px] font-semibold text-[#221C19] underline decoration-[#D48D3B] decoration-2 underline-offset-[6px] hover:text-[#904528] transition-colors"
            >{pageCopy('text08', "Join as an artist")}</Link>
          </div>

          <dl className="ah3-copy mt-10 flex items-center divide-x divide-[#221C19]/15">
            {ARTISTS_STATS.map((s, i) => (
              <div key={s.label} className={i === 0 ? 'pr-6' : 'px-6'}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-master-heading text-3xl text-[#1C1613]">{s.value}</dd>
                <dd className="mt-1 text-[10px] font-semibold tracking-[0.2em] uppercase text-[#8C7F76]">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* ============ Portrait wall ============ */}
        <div
          className="lg:col-span-7 relative h-[560px] sm:h-[640px] lg:h-[clamp(620px,calc(100svh-10rem),820px)] grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5 [mask-image:linear-gradient(to_bottom,transparent,#000_10%,#000_90%,transparent)]"
          aria-label="Featured artists"
        >
          {COLUMNS.map((col, c) => (
            <PortraitColumn
              key={c}
              items={col}
              dir={COLUMN_MOTION[c].dir}
              speed={COLUMN_MOTION[c].speed}
              delay={c === 1 ? -COLUMN_MOTION[c].speed / 3 : 0}
              className={c === 2 ? 'hidden sm:block' : ''}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
