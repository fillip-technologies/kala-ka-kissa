import { useSection } from '../../../context/usePublicData.js'
import { usePublicData } from '../../../context/usePublicData.js'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../animations'
import { PODCAST_CATEGORIES, categoryLabel } from '../../../data/podcasts'

const BG = '#FFFDF9'



const BARS = Array.from({ length: 36 }, (_, i) => 30 + ((i * 37) % 70)) // pseudo-random bar heights

const Arrow = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)
const Play = ({ size = 12 }) => (
  <svg width={size} height={size * 1.25} viewBox="0 0 8 10" fill="currentColor" aria-hidden="true">
    <path d="M0 0l8 5-8 5z" />
  </svg>
)

/**
 * Street Podcasts page — hero ("the record").
 * Left: eyebrow, masked headline, copy, CTAs, series chips, stats.
 * Right: the episode as a record — its photo is the square sleeve, and a terracotta vinyl
 * (grooves, episode artwork as the centre label) slides out from behind it and spins.
 * Below: a "Now playing" card with moving sound bars, episode no., title, guest, length and
 * Play (YouTube if `youtubeId`, else the episode list), plus a row of mini sleeves. Picking
 * another episode slides the record back into the sleeve, swaps it, and slides it out again.
 */
export default function PodcastsHero({ isReady = true }) {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-podcasts-podcasts-hero')


  // Live API records; the visual markup below is unchanged.
  const { podcasts } = usePublicData()
  const EPISODES = [...podcasts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  const TOTAL_MIN = EPISODES.reduce((s, e) => s + parseInt(e.duration, 10), 0)
  const STATS = [
  { value: String(EPISODES.length), label: 'Episodes' },
  { value: `${(TOTAL_MIN / 60).toFixed(1)}h`, label: 'Of talk' },
  { value: String(PODCAST_CATEGORIES.length - 1), label: 'Series' },
]

  const sectionRef = useRef(null)
  const [active, setActive] = useState(0)
  const [out, setOut] = useState(true) // record pulled out of the sleeve
  const timer = useRef(null)
  const ep = EPISODES[active]

  const pick = (i) => {
    if (i === active) return
    clearTimeout(timer.current)
    setOut(false)
    timer.current = setTimeout(() => {
      setActive(i)
      setOut(true)
    }, 450)
  }
  useEffect(() => () => clearTimeout(timer.current), [])

  useGSAP(
    () => {
      if (!isReady) return
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.from('.ph-eyebrow-line', { scaleX: 0, transformOrigin: 'left center', duration: 0.8 })
        .from('.ph-eyebrow-text', { y: 14, opacity: 0, duration: 0.7 }, '-=0.5')
        .from('.ph-line', { yPercent: 115, rotateZ: 1.2, duration: 1.15, ease: 'power4.out', stagger: 0.14 }, '-=0.5')
        .from('.ph-copy', { y: 22, opacity: 0, duration: 0.8, stagger: 0.08 }, '-=0.75')
        .from('.ph-sleeve', { y: 60, rotate: -6, opacity: 0, duration: 1.2, ease: 'expo.out' }, 0.2)
        .from('.ph-record', { xPercent: -45, opacity: 0, duration: 1.4, ease: 'expo.out' }, 0.7)
        .from('.ph-now', { y: 30, opacity: 0, duration: 0.9 }, 1)
    },
    { dependencies: [isReady], scope: sectionRef }
  )

  const playHref = ep.youtubeId ? `https://www.youtube.com/watch?v=${ep.youtubeId}` : '#episodes'

  return (
    <section ref={sectionRef} id="podcasts-hero" className="relative w-full overflow-hidden font-master-body" style={{ backgroundColor: BG }}>
      <style>{`
        @keyframes ph-spin { to { transform: rotate(360deg) } }
        @keyframes ph-bar { 0%,100% { transform: scaleY(.35) } 50% { transform: scaleY(1) } }
        @keyframes ph-in { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: none } }
        .ph-spin { animation: ph-spin 6s linear infinite }
        .ph-bar { animation: ph-bar 1.1s ease-in-out infinite; transform-origin: bottom }
        .ph-swap > * { animation: ph-in .6s cubic-bezier(.22,1,.36,1) both }
        .ph-swap > *:nth-child(2) { animation-delay: .06s }
        .ph-swap > *:nth-child(3) { animation-delay: .12s }
        @media (prefers-reduced-motion: reduce) { .ph-spin, .ph-bar, .ph-swap > * { animation: none } }
      `}</style>

      {/* warm glow */}
      <span className="pointer-events-none absolute -right-32 top-20 w-[680px] h-[680px] rounded-full bg-[radial-gradient(circle,rgba(240,184,119,0.25),transparent_65%)]" aria-hidden="true" />

      <div className="relative max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-10 items-center pt-36 sm:pt-44 lg:pt-40 pb-20 sm:pb-24">
        {/* ============ Text ============ */}
        <div className="lg:col-span-5 relative z-10">
          <div className="flex items-center gap-3 mb-5 sm:mb-7">
            <span className="ph-eyebrow-line block w-10 sm:w-14 h-px bg-[#904528]" />
            <span className="ph-eyebrow-text text-[11px] sm:text-xs font-semibold tracking-[0.28em] uppercase text-[#904528]">{pageCopy('text01', "Street Podcasts")}<span className="ml-2 normal-case tracking-normal italic font-master-heading font-medium text-[#6B615B] text-sm">{pageCopy('text02', "— press play")}</span>
            </span>
          </div>

          <h1 className="font-master-heading font-semibold tracking-tight text-[#1C1613] leading-[1.02] text-[2.75rem] sm:text-6xl lg:text-[3.9rem] xl:text-[4.5rem]">
            <span className="block overflow-hidden pb-2">
              <span className="ph-line inline-block">{pageCopy('text03', "Hear it from")}</span>
            </span>
            <span className="block overflow-hidden pb-2 pl-[8%] sm:pl-[12%]">
              <span className="ph-line inline-block">{pageCopy('text04', "the ")}<em className="italic font-bold text-[#904528]">{pageCopy('text05', "street")}</em>
                <span className="text-[#D48D3B]">.</span>
              </span>
            </span>
          </h1>

          <p className="ph-copy mt-6 max-w-md text-[15px] sm:text-base leading-relaxed text-[#6B615B]">{pageCopy('text06', "Long conversations with artists, recorded where they work — on street corners, in studios and backstage. Watch on YouTube or listen along.")}</p>

          <div className="ph-copy mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a
              href="#episodes"
              className="group inline-flex items-center gap-3 h-12 px-7 rounded-full bg-[#904528] text-white text-[13px] font-semibold tracking-wide shadow-[0_14px_28px_-14px_rgba(144,69,40,0.8)] hover:bg-[#7b381e] transition-colors"
            >{pageCopy('text07', "Browse episodes")}<span className="transition-transform duration-300 group-hover:translate-x-1">
                <Arrow />
              </span>
            </a>
            <Link
              to="/enquire?topic=Collaboration#enquiry-form"
              className="text-[13px] font-semibold text-[#221C19] underline decoration-[#D48D3B] decoration-2 underline-offset-[6px] hover:text-[#904528] transition-colors"
            >{pageCopy('text08', "Suggest a guest")}</Link>
          </div>

          <ul className="ph-copy mt-10 flex flex-wrap gap-2" aria-label="Series">
            {PODCAST_CATEGORIES.filter((c) => c.key !== 'all').map((c) => (
              <li key={c.key}>
                <a href="#episodes" className="inline-flex items-center h-9 px-4 rounded-full border border-[#E3D7C6] bg-[#FFFDF9] text-[13px] font-medium text-[#4F4640] hover:border-[#904528]/60 hover:text-[#904528] transition-colors">
                  {c.label}
                </a>
              </li>
            ))}
          </ul>

          <dl className="ph-copy mt-10 flex items-center divide-x divide-[#221C19]/15">
            {STATS.map((s, i) => (
              <div key={s.label} className={i === 0 ? 'pr-6' : 'px-6'}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-master-heading text-3xl text-[#1C1613]">{s.value}</dd>
                <dd className="mt-1 text-[10px] font-semibold tracking-[0.2em] uppercase text-[#8C7F76]">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* ============ Record ============ */}
        <div className="lg:col-span-7">
          <div className="relative w-full max-w-[600px] mx-auto">
            <div className="relative aspect-[10/7]">
              {/* Vinyl */}
              <div
                className="ph-record absolute top-[4%] w-[62%] aspect-square transition-[left] duration-[450ms] ease-[cubic-bezier(0.65,0,0.35,1)]"
                style={{ left: out ? '36%' : '4%' }}
                aria-hidden="true"
              >
                <div
                  className="ph-spin w-full h-full rounded-full shadow-[0_30px_60px_-30px_rgba(34,28,25,0.7)]"
                  style={{
                    background:
                      'radial-gradient(circle, transparent 0 31%, rgba(255,255,255,0.06) 31.5% 32%, transparent 32.5%), repeating-radial-gradient(circle, #6B2F1A 0 2px, #7A3920 2px 4px), conic-gradient(from 30deg, rgba(255,255,255,0.18), transparent 20%, rgba(255,255,255,0.12) 50%, transparent 70%, rgba(255,255,255,0.18))',
                    backgroundBlendMode: 'normal, normal, overlay',
                  }}
                >
                  <span className="absolute inset-[30%] rounded-full overflow-hidden border-[3px] border-[#F0B877]">
                    <img src={ep.thumbnail} alt="" className="w-full h-full object-cover" />
                  </span>
                  <span className="absolute inset-[48.5%] rounded-full bg-[#FFFDF9]" />
                </div>
              </div>

              {/* Sleeve */}
              <div className="ph-sleeve absolute left-0 top-0 w-[66%] aspect-square z-10">
                <div key={ep.id} className="relative w-full h-full rounded-[22px] overflow-hidden bg-[#EDE7DC] shadow-[0_40px_70px_-36px_rgba(34,28,25,0.7)]">
                  <img src={ep.thumbnail} alt={ep.title} className="w-full h-full object-cover" />
                  <span className="absolute inset-0 bg-gradient-to-t from-[#1C1613]/70 via-transparent to-transparent" />
                  <span className="absolute top-4 left-4 inline-flex items-center h-7 px-3 rounded-full bg-[#FFFDF9]/95 text-[#904528] text-[10px] font-bold tracking-[0.2em] uppercase">{pageCopy('text09', "Ep. ")}{String(ep.number).padStart(2, '0')}
                  </span>
                  <span className="absolute left-4 right-4 bottom-4 text-white">
                    <span className="block text-[9.5px] font-semibold tracking-[0.22em] uppercase text-[#F0B877]">{categoryLabel(ep.category)}</span>
                    <span className="mt-1 block font-master-heading text-[1.25rem] sm:text-[1.6rem] leading-tight">{ep.title}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Now playing */}
            <div className="ph-now mt-6 sm:mt-8 rounded-[24px] bg-[#FFFDF9] border border-[#EADFCF] p-4 sm:p-5 shadow-[0_30px_60px_-40px_rgba(34,28,25,0.5)]">
              <div className="flex items-center gap-4">
                <a
                  href={playHref}
                  {...(ep.youtubeId ? { target: '_blank', rel: 'noreferrer' } : {})}
                  aria-label={`Play episode ${ep.number}: ${ep.title}`}
                  className="group shrink-0 grid place-items-center w-14 h-14 rounded-full bg-[#904528] text-white shadow-[0_12px_24px_-10px_rgba(144,69,40,0.8)] hover:bg-[#7b381e] transition-colors"
                >
                  <span className="pl-0.5 transition-transform group-hover:scale-110">
                    <Play size={14} />
                  </span>
                </a>
                <div key={ep.id} className="ph-swap min-w-0 flex-1">
                  <p className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.22em] uppercase text-[#904528]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#D48D3B] animate-pulse" />{pageCopy('text10', "Now playing · Ep. ")}{String(ep.number).padStart(2, '0')}
                  </p>
                  <p className="mt-1 font-master-heading text-[1.15rem] sm:text-[1.3rem] leading-tight text-[#1C1613] truncate">{ep.title}</p>
                  <p className="mt-0.5 text-[12.5px] text-[#6B615B] truncate">
                    {ep.guest.name} · {ep.guest.discipline} · {ep.duration}
                  </p>
                </div>
                {/* sound bars */}
                <div className="hidden sm:flex items-end gap-[3px] h-10 shrink-0" aria-hidden="true">
                  {BARS.slice(0, 22).map((h, i) => (
                    <span key={i} className="ph-bar w-[3px] rounded-full bg-[#D48D3B]" style={{ height: `${h}%`, animationDelay: `${(i % 7) * -0.16}s` }} />
                  ))}
                </div>
              </div>

              {/* mini sleeves */}
              <div className="mt-4 pt-4 border-t border-[#221C19]/8 flex items-center gap-2 sm:gap-3">
                <span className="hidden sm:block text-[10px] font-semibold tracking-[0.22em] uppercase text-[#8C7F76] mr-1">{pageCopy('text11', "Episodes")}</span>
                {EPISODES.map((e, i) => {
                  const on = i === active
                  return (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => pick(i)}
                      aria-pressed={on}
                      aria-label={`Episode ${e.number}: ${e.title}`}
                      className={`relative w-11 h-11 sm:w-12 sm:h-12 rounded-[10px] overflow-hidden cursor-pointer transition-all duration-300 ${
                        on ? 'ring-[3px] ring-[#D48D3B] ring-offset-2 ring-offset-[#FFFDF9] -translate-y-0.5' : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={e.thumbnail} alt="" className="w-full h-full object-cover" />
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
