import { useSection } from '../../../context/usePublicData.js'
import { usePublicData } from '../../../context/usePublicData.js'
import { useMemo, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../animations'
import { canvasTextureStyle } from '../../../constants/canvasTexture'
import { STORY_KINDS } from '../../../data/stories'
import StoryCard from './StoryCard'

const ALL = 'All'

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
)

/**
 * Stories of Artists page — all stories (#all-stories).
 * Kind tabs (Journey / Process / Interview / Struggle) with counts, a "Films only" toggle
 * and a search line over title, excerpt and artist. Simple cards, 3 per row on desktop.
 */
export default function StoriesListing() {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-stories-stories-listing')


  // Live API records; the visual markup below is unchanged.
  const { STORIES_LIST } = usePublicData()


  const sectionRef = useRef(null)
  const [kind, setKind] = useState(ALL)
  const [filmsOnly, setFilmsOnly] = useState(false)
  const [query, setQuery] = useState('')

  const counts = useMemo(() => {
    const c = { [ALL]: STORIES_LIST.length }
    STORY_KINDS.forEach((k) => (c[k] = STORIES_LIST.filter((s) => s.kind === k).length))
    return c
  }, [STORIES_LIST])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return STORIES_LIST.filter((s) => {
      if (kind !== ALL && s.kind !== kind) return false
      if (filmsOnly && !s.hasVideo) return false
      if (!q) return true
      return [s.title, s.excerpt, s.artist?.name ?? '', s.artist?.discipline ?? ''].some((f) => f.toLowerCase().includes(q))
    })
  }, [query, STORIES_LIST, kind, filmsOnly])

  const reset = () => {
    setKind(ALL)
    setFilmsOnly(false)
    setQuery('')
  }

  useGSAP(
    () => {
      const st = { trigger: sectionRef.current, start: 'top 75%' }
      gsap.from('.sl-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.sl-fade', { y: 22, opacity: 0, duration: 0.8, stagger: 0.08, delay: 0.2, ease: 'power3.out', scrollTrigger: st })
    },
    { scope: sectionRef }
  )

  const resultKey = results.map((r) => r.id).join(',')
  useGSAP(
    () => {
      gsap.fromTo('.sl-card', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.06, overwrite: true })
    },
    { scope: sectionRef, dependencies: [resultKey] }
  )

  const pill = (active) =>
    `h-10 px-4 rounded-full border text-[13.5px] font-medium transition-colors cursor-pointer ${
      active ? 'bg-[#221C19] border-[#221C19] text-white' : 'bg-[#FFFDF9]/70 border-[#E3D7C6] text-[#4F4640] hover:border-[#904528]/60'
    }`

  return (
    <section ref={sectionRef} id="all-stories" className="relative w-full font-master-body py-20 sm:py-28 scroll-mt-24" style={canvasTextureStyle}>
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        {/* ============ Header ============ */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div>
            <div className="sl-fade flex items-center gap-4 mb-6">
              <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
              <span className="text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">{pageCopy('text01', "All stories")}<span className="ml-2 normal-case tracking-normal italic font-master-heading font-medium text-[#6B615B] text-sm">— {STORIES_LIST.length}{pageCopy('text02', " kisse")}</span>
              </span>
            </div>
            <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[0.98] text-[2.6rem] sm:text-6xl lg:text-[4.2rem]">
              <span className="block overflow-hidden pb-[0.08em]">
                <span className="sl-line block">{pageCopy('text03', "Read, watch,")}</span>
              </span>
              <span className="block overflow-hidden pb-[0.08em] pl-[0.6em]">
                <span className="sl-line block">
                  <span className="italic font-medium text-[#904528]">{pageCopy('text04', "listen")}</span>
                  <span className="text-[#D48D3B]">.</span>
                </span>
              </span>
            </h2>
          </div>
          <p className="sl-fade max-w-xs lg:text-right text-sm sm:text-[15px] leading-relaxed text-[#5C534D] lg:pb-3">{pageCopy('text05', "Pick a kind of story, or search for an artist or art form.")}</p>
        </div>

        {/* ============ Filters ============ */}
        <div className="sl-fade mt-10 sm:mt-12 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <ul className="flex gap-2 overflow-x-auto -mx-6 px-6 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Kind of story">
            {[ALL, ...STORY_KINDS].map((k) => {
              const active = kind === k
              return (
                <li key={k} className="shrink-0">
                  <button type="button" onClick={() => setKind(k)} aria-pressed={active} className={pill(active)}>
                    {k} <span className={`ml-0.5 text-[11px] ${active ? 'text-white/60' : 'text-[#ADA29A]'}`}>{counts[k]}</span>
                  </button>
                </li>
              )
            })}
            <li className="shrink-0 pl-2 ml-1 border-l border-[#221C19]/12">
              <button type="button" onClick={() => setFilmsOnly((v) => !v)} aria-pressed={filmsOnly} className={`${pill(filmsOnly)} inline-flex items-center gap-2`}>
                <svg width="8" height="10" viewBox="0 0 8 10" fill="currentColor" aria-hidden="true">
                  <path d="M0 0l8 5-8 5z" />
                </svg>{pageCopy('text06', "Films only")}</button>
            </li>
          </ul>
          <label className="relative lg:w-64">
            <span className="sr-only">{pageCopy('text07', "Search stories")}</span>
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8C7F76]">
              <SearchIcon />
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search stories"
              className="w-full h-10 pl-11 pr-4 rounded-full bg-[#FFFDF9] border border-[#E3D7C6] text-[14px] text-[#221C19] placeholder:text-[#ADA29A] outline-none focus:border-[#904528]/50 focus:ring-4 focus:ring-[#904528]/10 transition"
            />
          </label>
        </div>

        {/* ============ Grid ============ */}
        {results.length ? (
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 lg:gap-x-9 gap-y-14">
            {results.map((s) => (
              <StoryCard key={s.id} story={s} />
            ))}
          </div>
        ) : (
          <div className="mt-16 py-16 text-center border-y border-[#221C19]/10">
            <p className="font-master-heading text-2xl text-[#1C1613]">{pageCopy('text08', "No stories match that.")}</p>
            <button
              type="button"
              onClick={reset}
              className="mt-4 text-[13px] font-semibold text-[#221C19] underline decoration-[#D48D3B] decoration-2 underline-offset-[6px] hover:text-[#904528] cursor-pointer"
            >{pageCopy('text09', "Show all stories")}</button>
          </div>
        )}
      </div>
    </section>
  )
}
