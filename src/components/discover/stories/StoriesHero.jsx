import { useSection } from '../../../context/usePublicData.js'
import { usePublicData } from '../../../context/usePublicData.js'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../animations'


const BG = '#FFFDF9'
 // newest five stories shuffle in the hero
const AUTO_MS = 6000

const Arrow = ({ size = 16, flip = false }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={flip ? { transform: 'scaleX(-1)' } : undefined}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

const Play = () => (
  <svg width="9" height="11" viewBox="0 0 8 10" fill="currentColor" aria-hidden="true">
    <path d="M0 0l8 5-8 5z" />
  </svg>
)

// Where each card sits by its place in the stack (0 = front). Back cards fan up and to the right.
const SLOTS = [
  { x: 0, y: 0, r: 0, s: 1, o: 1 },
  { x: 11, y: -3, r: 6, s: 0.94, o: 1 },
  { x: 21, y: -5, r: 12, s: 0.88, o: 1 },
  { x: 26, y: -7, r: 16, s: 0.82, o: 0 },
]
const slotStyle = (pos) => {
  const s = SLOTS[Math.min(pos, SLOTS.length - 1)]
  return {
    transform: `translate(${s.x}%, ${s.y}%) rotate(${s.r}deg) scale(${s.s})`,
    opacity: s.o,
  }
}

/**
 * Stories of Artists page — hero.
 * Left: eyebrow → masked headline → copy → CTAs → stats.
 * Right: the newest stories as a fanned stack of covers. The front story auto-advances
 * (pauses on hover/focus); arrows, the numbered index or a click on a back card shuffle it.
 */
export default function StoriesHero({ isReady = true }) {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-stories-stories-hero')


  // Live API records; the visual markup below is unchanged.
  const { STORIES_LIST, STORIES_STATS } = usePublicData()
  const STACK = STORIES_LIST.slice(0, 5)

  const sectionRef = useRef(null)
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const n = STACK.length

  const go = useCallback((i) => setActive(((i % n) + n) % n), [n])

  // Auto-advance (restarts whenever the front story changes)
  useEffect(() => {
    if (!isReady || paused) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const t = setTimeout(() => go(active + 1), AUTO_MS)
    return () => clearTimeout(t)
  }, [active, paused, isReady, go])

  useGSAP(
    () => {
      if (!isReady) return
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.from('.sh-eyebrow-line', { scaleX: 0, transformOrigin: 'left center', duration: 0.8 })
        .from('.sh-eyebrow-text', { y: 14, opacity: 0, duration: 0.7 }, '-=0.5')
        .from('.sh-line', { yPercent: 115, rotateZ: 1.2, duration: 1.15, ease: 'power4.out', stagger: 0.14 }, '-=0.5')
        .from('.sh-copy', { y: 22, opacity: 0, duration: 0.8, stagger: 0.08 }, '-=0.75')
        .from('.sh-deal', { y: 120, rotate: -14, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: { each: 0.1, from: 'end' } }, 0.15)
        .from('.sh-ctrl', { y: 16, opacity: 0, duration: 0.7 }, '-=0.6')
    },
    { dependencies: [isReady], scope: sectionRef }
  )

  const front = STACK[active]

  return (
    <section ref={sectionRef} id="stories-hero" className="relative w-full overflow-hidden font-master-body" style={{ backgroundColor: BG }}>
      <style>{`
        @keyframes sh-progress { from { transform: scaleX(0) } to { transform: scaleX(1) } }
        @keyframes sh-caption { from { opacity: 0; transform: translateY(14px) } to { opacity: 1; transform: none } }
        .sh-caption > * { animation: sh-caption .7s cubic-bezier(.22,1,.36,1) both }
        .sh-caption > *:nth-child(2) { animation-delay: .08s }
        .sh-caption > *:nth-child(3) { animation-delay: .16s }
        .sh-caption > *:nth-child(4) { animation-delay: .24s }
        @media (prefers-reduced-motion: reduce) { .sh-caption > *, .sh-bar { animation: none !important } }
      `}</style>

      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-10 items-center pt-36 sm:pt-44 lg:pt-44 pb-20 lg:pb-24">
        {/* ============ Text ============ */}
        <div className="lg:col-span-5 relative z-10">
          <div className="flex items-center gap-3 mb-5 sm:mb-7">
            <span className="sh-eyebrow-line block w-10 sm:w-14 h-px bg-[#904528]" />
            <span className="sh-eyebrow-text text-[11px] sm:text-xs font-semibold tracking-[0.28em] uppercase text-[#904528]">{pageCopy('text01', "Stories of Artists")}<span className="ml-2 normal-case tracking-normal italic font-master-heading font-medium text-[#6B615B] text-sm">{pageCopy('text02', "— in their words")}</span>
            </span>
          </div>

          <h1 className="font-master-heading font-semibold tracking-tight text-[#1C1613] leading-[1.02] text-[2.75rem] sm:text-6xl lg:text-[3.8rem] xl:text-[4.6rem]">
            <span className="block overflow-hidden pb-2">
              <span className="sh-line inline-block">{pageCopy('text03', "Every work")}</span>
            </span>
            <span className="block overflow-hidden pb-2 pl-[8%] sm:pl-[12%]">
              <span className="sh-line inline-block">{pageCopy('text04', "has a ")}<em className="italic font-bold text-[#904528]">{pageCopy('text05', "kissa")}</em>
                <span className="text-[#D48D3B]">.</span>
              </span>
            </span>
          </h1>

          <p className="sh-copy mt-6 max-w-md text-[15px] sm:text-base leading-relaxed text-[#6B615B]">{pageCopy('text06', "Journeys, struggles and the slow work of making — interviews, essays and short films with the artists of Kala Ka Kissa.")}</p>

          <div className="sh-copy mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a
              href="#all-stories"
              className="group inline-flex items-center gap-3 h-12 px-7 rounded-full bg-[#904528] text-white text-[13px] font-semibold tracking-wide shadow-[0_14px_28px_-14px_rgba(144,69,40,0.8)] hover:bg-[#7b381e] transition-colors"
            >{pageCopy('text07', "Start reading")}<span className="transition-transform duration-300 group-hover:translate-x-1">
                <Arrow />
              </span>
            </a>
            <Link
              to="/enquire?topic=Collaboration#enquiry-form"
              className="text-[13px] font-semibold text-[#221C19] underline decoration-[#D48D3B] decoration-2 underline-offset-[6px] hover:text-[#904528] transition-colors"
            >{pageCopy('text08', "Share your story")}</Link>
          </div>

          <dl className="sh-copy mt-10 flex items-center divide-x divide-[#221C19]/15">
            {STORIES_STATS.map((s, i) => (
              <div key={s.label} className={i === 0 ? 'pr-6' : 'px-6'}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-master-heading text-3xl text-[#1C1613]">{s.value}</dd>
                <dd className="mt-1 text-[10px] font-semibold tracking-[0.2em] uppercase text-[#8C7F76]">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* ============ Story stack ============ */}
        <div
          className="lg:col-span-7 relative"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_200px] lg:grid-cols-[minmax(0,1fr)_190px] xl:grid-cols-[minmax(0,1fr)_210px] gap-10 sm:gap-8 items-end">
            {/* Cards */}
            <div className="relative w-[80%] sm:w-[76%] mt-6 sm:mt-10 aspect-[4/5]" aria-roledescription="carousel" aria-label="Latest stories">
              {STACK.map((story, i) => {
                const pos = (i - active + n) % n
                const isFront = pos === 0
                return (
                  <div key={story.id} className="sh-deal absolute inset-0" style={{ zIndex: n - pos }}>
                    <div
                      className="absolute inset-0 origin-bottom-left transition-[transform,opacity] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                      style={slotStyle(pos)}
                      aria-hidden={!isFront}
                    >
                      {isFront ? (
                        <Link
                          to={`/stories/${story.slug}`}
                          className="group block relative w-full h-full rounded-[26px] overflow-hidden bg-[#EDE7DC] shadow-[0_40px_70px_-34px_rgba(34,28,25,0.65)]"
                        >
                          <img src={story.cover} alt="" className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.06]" draggable="false" />
                          <span className="absolute inset-0 bg-gradient-to-t from-[#1C1613]/95 via-[#1C1613]/45 via-50% to-transparent" />

                          <span className="absolute top-5 left-5 inline-flex items-center gap-2 h-8 px-3.5 rounded-full bg-[#FFFDF9]/95 text-[#904528] text-[10px] font-bold tracking-[0.2em] uppercase">
                            {story.hasVideo && <Play />}
                            {story.kind}
                          </span>

                          <span key={story.id} className="sh-caption absolute inset-x-0 bottom-0 p-6 sm:p-8 text-white">
                            <span className="block text-[10.5px] font-semibold tracking-[0.24em] uppercase text-[#F0B877]">
                              {story.artist?.name} · {story.readTime}
                            </span>
                            <span className="mt-2 block font-master-heading text-[1.75rem] sm:text-[2.3rem] leading-[1.05]">{story.title}</span>
                            <span className="mt-3 hidden sm:block max-w-sm text-[13.5px] leading-relaxed text-white/75 line-clamp-2">{story.excerpt}</span>
                            <span className="mt-5 inline-flex items-center gap-2 text-[12.5px] font-semibold border-b border-[#D48D3B] pb-0.5">
                              {story.hasVideo ? 'Watch the story' : 'Read the story'}
                              <span className="transition-transform duration-300 group-hover:translate-x-1">
                                <Arrow size={14} />
                              </span>
                            </span>
                          </span>
                        </Link>
                      ) : (
                        <button
                          type="button"
                          tabIndex={-1}
                          onClick={() => go(i)}
                          className="block relative w-full h-full rounded-[26px] overflow-hidden bg-[#EDE7DC] shadow-[0_30px_60px_-36px_rgba(34,28,25,0.6)] cursor-pointer"
                        >
                          <img src={story.cover} alt="" className="absolute inset-0 w-full h-full object-cover" draggable="false" />
                          <span className="absolute inset-0 bg-[#FFFDF9]/25" />
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Index + controls */}
            <div className="sh-ctrl">
              <p className="text-[10px] font-semibold tracking-[0.26em] uppercase text-[#8C7F76]">{pageCopy('text09', "Latest kisse")}</p>
              <ol className="mt-4 border-t border-[#221C19]/12">
                {STACK.map((story, i) => {
                  const on = i === active
                  return (
                    <li key={story.id} className="relative border-b border-[#221C19]/12">
                      <button
                        type="button"
                        onClick={() => go(i)}
                        aria-current={on || undefined}
                        className="w-full flex items-baseline gap-3 py-3 text-left cursor-pointer group"
                      >
                        <span className={`shrink-0 font-master-heading italic text-sm transition-colors ${on ? 'text-[#904528]' : 'text-[#221C19]/30'}`}>
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span className={`min-w-0 text-[13px] leading-snug transition-colors ${on ? 'text-[#1C1613] font-semibold' : 'text-[#6B615B] group-hover:text-[#1C1613]'}`}>
                          {story.title}
                        </span>
                      </button>
                      {on && (
                        <span
                          key={`${active}-${paused}`}
                          className="sh-bar absolute left-0 -bottom-px h-[2px] w-full bg-[#904528] origin-left"
                          style={{ animation: paused ? 'none' : `sh-progress ${AUTO_MS}ms linear both`, transform: paused ? 'scaleX(1)' : undefined }}
                        />
                      )}
                    </li>
                  )
                })}
              </ol>

              <div className="mt-5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => go(active - 1)}
                  aria-label="Previous story"
                  className="grid place-items-center w-11 h-11 rounded-full border border-[#221C19]/20 text-[#221C19] hover:border-[#904528] hover:text-[#904528] transition-colors cursor-pointer"
                >
                  <Arrow flip />
                </button>
                <button
                  type="button"
                  onClick={() => go(active + 1)}
                  aria-label="Next story"
                  className="grid place-items-center w-11 h-11 rounded-full bg-[#221C19] text-white hover:bg-[#904528] transition-colors cursor-pointer"
                >
                  <Arrow />
                </button>
                <span className="ml-1 text-[12px] font-semibold tracking-[0.18em] text-[#221C19]" aria-live="polite">
                  {String(active + 1).padStart(2, '0')}
                  <span className="text-[#221C19]/35"> / {String(n).padStart(2, '0')}</span>
                  <span className="sr-only">: {front.title}</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
