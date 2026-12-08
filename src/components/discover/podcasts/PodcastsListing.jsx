import { useSection } from '../../../context/usePublicData.js'
import { usePublicData } from '../../../context/usePublicData.js'
import { useMemo, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../animations'
import { canvasTextureStyle } from '../../../constants/canvasTexture'
import { PODCAST_CATEGORIES } from '../../../data/podcasts'
import EpisodeCard from './EpisodeCard'

const ALL = 'all'
const SORTS = [
  { key: 'new', label: 'Newest first', fn: (a, b) => b.publishedAt.localeCompare(a.publishedAt) },
  { key: 'old', label: 'Oldest first', fn: (a, b) => a.publishedAt.localeCompare(b.publishedAt) },
  { key: 'short', label: 'Shortest first', fn: (a, b) => parseInt(a.duration, 10) - parseInt(b.duration, 10) },
]

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
)

/**
 * Street Podcasts page — all episodes (#episodes).
 * Series tabs with counts, a sort select and a search line (title, description, guest);
 * simple episode cards, 3 per row on desktop.
 */
export default function PodcastsListing() {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-podcasts-podcasts-listing')


  // Live API records; the visual markup below is unchanged.
  const { podcasts } = usePublicData()


  const sectionRef = useRef(null)
  const [series, setSeries] = useState(ALL)
  const [sort, setSort] = useState('new')
  const [query, setQuery] = useState('')

  const counts = useMemo(() => {
    const c = { [ALL]: podcasts.length }
    PODCAST_CATEGORIES.forEach((s) => s.key !== ALL && (c[s.key] = podcasts.filter((p) => p.category === s.key).length))
    return c
  }, [podcasts])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return podcasts
      .filter((p) => {
        if (series !== ALL && p.category !== series) return false
        if (!q) return true
        return [p.title, p.description, p.guest.name, p.guest.discipline].some((f) => f.toLowerCase().includes(q))
      })
      .sort(SORTS.find((s) => s.key === sort).fn)
  }, [query, podcasts, series, sort])

  const reset = () => {
    setSeries(ALL)
    setQuery('')
  }

  useGSAP(
    () => {
      const st = { trigger: sectionRef.current, start: 'top 75%' }
      gsap.from('.pl-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.pl-fade', { y: 22, opacity: 0, duration: 0.8, stagger: 0.08, delay: 0.2, ease: 'power3.out', scrollTrigger: st })
    },
    { scope: sectionRef }
  )

  const resultKey = results.map((r) => r.id).join(',')
  useGSAP(
    () => {
      gsap.fromTo('.pl-card', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.06, overwrite: true })
    },
    { scope: sectionRef, dependencies: [resultKey] }
  )

  const pill = (active) =>
    `h-10 px-4 rounded-full border text-[13.5px] font-medium transition-colors cursor-pointer ${
      active ? 'bg-[#221C19] border-[#221C19] text-white' : 'bg-[#FFFDF9]/70 border-[#E3D7C6] text-[#4F4640] hover:border-[#904528]/60'
    }`

  return (
    <section ref={sectionRef} id="episodes" className="relative w-full font-master-body py-20 sm:py-28 scroll-mt-24" style={canvasTextureStyle}>
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        {/* ============ Header ============ */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div>
            <div className="pl-fade flex items-center gap-4 mb-6">
              <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
              <span className="text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">{pageCopy('text01', "All episodes")}<span className="ml-2 normal-case tracking-normal italic font-master-heading font-medium text-[#6B615B] text-sm">— {podcasts.length}{pageCopy('text02', " so far")}</span>
              </span>
            </div>
            <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[0.98] text-[2.6rem] sm:text-6xl lg:text-[4.2rem]">
              <span className="block overflow-hidden pb-[0.08em]">
                <span className="pl-line block">{pageCopy('text03', "Pull up a")}</span>
              </span>
              <span className="block overflow-hidden pb-[0.08em] pl-[0.6em]">
                <span className="pl-line block">
                  <span className="italic font-medium text-[#904528]">{pageCopy('text04', "chair")}</span>
                  <span className="text-[#D48D3B]">.</span>
                </span>
              </span>
            </h2>
          </div>
          <p className="pl-fade max-w-xs lg:text-right text-sm sm:text-[15px] leading-relaxed text-[#5C534D] lg:pb-3">{pageCopy('text05', "Pick a series, or search for an artist or an art form.")}</p>
        </div>

        {/* ============ Filters ============ */}
        <div className="pl-fade mt-10 sm:mt-12 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <ul className="flex gap-2 overflow-x-auto -mx-6 px-6 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Series">
            {PODCAST_CATEGORIES.map((c) => {
              const active = series === c.key
              return (
                <li key={c.key} className="shrink-0">
                  <button type="button" onClick={() => setSeries(c.key)} aria-pressed={active} className={pill(active)}>
                    {c.label} <span className={`ml-0.5 text-[11px] ${active ? 'text-white/60' : 'text-[#ADA29A]'}`}>{counts[c.key]}</span>
                  </button>
                </li>
              )
            })}
          </ul>

          <div className="flex flex-col sm:flex-row gap-3">
            <label className="relative sm:w-44">
              <span className="sr-only">{pageCopy('text06', "Sort episodes")}</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="w-full h-10 pl-4 pr-10 rounded-full bg-[#FFFDF9] border border-[#E3D7C6] text-[14px] text-[#221C19] outline-none appearance-none cursor-pointer focus:border-[#904528]/50 focus:ring-4 focus:ring-[#904528]/10 transition"
              >
                {SORTS.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
              <svg className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#8C7F76]" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </label>
            <label className="relative sm:w-60">
              <span className="sr-only">{pageCopy('text07', "Search episodes")}</span>
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8C7F76]">
                <SearchIcon />
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search episodes"
                className="w-full h-10 pl-11 pr-4 rounded-full bg-[#FFFDF9] border border-[#E3D7C6] text-[14px] text-[#221C19] placeholder:text-[#ADA29A] outline-none focus:border-[#904528]/50 focus:ring-4 focus:ring-[#904528]/10 transition"
              />
            </label>
          </div>
        </div>

        {/* ============ Grid ============ */}
        {results.length ? (
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 lg:gap-x-9 gap-y-14">
            {results.map((p) => (
              <EpisodeCard key={p.id} episode={p} className="pl-card" />
            ))}
          </div>
        ) : (
          <div className="mt-16 py-16 text-center border-y border-[#221C19]/10">
            <p className="font-master-heading text-2xl text-[#1C1613]">{pageCopy('text08', "No episodes match that.")}</p>
            <button
              type="button"
              onClick={reset}
              className="mt-4 text-[13px] font-semibold text-[#221C19] underline decoration-[#D48D3B] decoration-2 underline-offset-[6px] hover:text-[#904528] cursor-pointer"
            >{pageCopy('text09', "Show all episodes")}</button>
          </div>
        )}
      </div>
    </section>
  )
}
