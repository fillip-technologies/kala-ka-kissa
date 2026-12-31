import { useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../animations'
import { ORIGINAL_PAINTINGS, PAINTING_ORIENTATIONS, PAINTING_SORTS, PAINTING_STYLES } from '../../../data/paintings'
import PaintingCard from './PaintingCard'
import { useSection } from '../../../context/useSiteContent'

const ALL = 'All'

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
)
const ChevronIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m6 9 6 6 6-6" />
  </svg>
)

function sortPaintings(list, sort) {
  const out = [...list]
  if (sort === 'price-asc') out.sort((a, b) => a.price - b.price)
  else if (sort === 'price-desc') out.sort((a, b) => b.price - a.price)
  else if (sort === 'newest') out.sort((a, b) => b.year - a.year)
  else out.sort((a, b) => Number(b.featured) - Number(a.featured))
  // Sold pieces always sink to the end
  return out.sort((a, b) => Number(a.stock <= 0) - Number(b.stock <= 0))
}

/**
 * Paintings shop page — "All paintings" (the collection grid).
 * Sticky filter bar (style chips with counts, search, sort, available-only) over a
 * staggered masonry wall of matted paintings. `?style=Madhubani` (from the hero chips)
 * preselects a style. Anchor: #collection.
 *
 * Reused by the Pre-loved Paintings page: pass `items`, its own CMS `section` key and
 * default `copy` (text01…text17), and `hideEmptyStyles` to drop chips with no paintings.
 */
export default function PaintingsCollection({
  items = ORIGINAL_PAINTINGS,
  section = 'page-paintings-paintings-collection',
  copy = {},
  hideEmptyStyles = false,
}) {
  const cms = useSection(section)
  const t = (key, fallback) => cms(key, copy[key] ?? fallback)
  const PAINTINGS = items
  const sectionRef = useRef(null)
  const [searchParams] = useSearchParams()

  const rawStyle = searchParams.get('style')
  const paramStyle = PAINTING_STYLES.includes(rawStyle) ? rawStyle : ALL
  const rawOrientation = String(searchParams.get('orientation') || '').toLowerCase()
  const paramOrientation = rawOrientation === 'portrait' || rawOrientation === 'landscape' ? rawOrientation : ALL
  const [style, setStyle] = useState(paramStyle)
  const [orientation, setOrientation] = useState(paramOrientation)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('featured')
  const [availableOnly, setAvailableOnly] = useState(false)

  // A hero chip was clicked while already on the page → follow it
  const [syncedStyle, setSyncedStyle] = useState(paramStyle)
  if (paramStyle !== syncedStyle) {
    setSyncedStyle(paramStyle)
    setStyle(paramStyle)
  }

  const counts = useMemo(() => {
    const c = { [ALL]: PAINTINGS.length }
    PAINTING_STYLES.forEach((s) => (c[s] = PAINTINGS.filter((p) => p.category === s).length))
    return c
  }, [PAINTINGS])
  const styles = hideEmptyStyles ? PAINTING_STYLES.filter((s) => counts[s] > 0) : PAINTING_STYLES

  const orientationCounts = useMemo(() => {
    const c = { [ALL]: PAINTINGS.length, portrait: 0, landscape: 0 }
    PAINTINGS.forEach((p) => {
      if (p.orientation === 'landscape') c.landscape += 1
      else c.portrait += 1
    })
    return c
  }, [PAINTINGS])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = PAINTINGS.filter((p) => {
      if (style !== ALL && p.category !== style) return false
      if (orientation !== ALL && p.orientation !== orientation) return false
      if (availableOnly && p.stock <= 0) return false
      if (!q) return true
      return [p.title, p.artist.name, p.artist.location, p.category, p.medium].some((f) => f.toLowerCase().includes(q))
    })
    return sortPaintings(list, sort)
  }, [PAINTINGS, style, orientation, query, sort, availableOnly])

  // Uniform frame size so every painting sits cleanly in the same frame size per row.
  const frameRatio = orientation === 'landscape' ? '4 / 3' : '4 / 5'

  const isFiltered = style !== ALL || orientation !== ALL || query.trim() || availableOnly
  const clearAll = () => {
    setStyle(ALL)
    setOrientation(ALL)
    setQuery('')
    setAvailableOnly(false)
  }

  // Header reveal (once, on scroll)
  useGSAP(
    () => {
      const st = { trigger: sectionRef.current, start: 'top 75%' }
      gsap.from('.gc-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.gc-fade', { y: 22, opacity: 0, duration: 0.8, stagger: 0.08, delay: 0.2, ease: 'power3.out', scrollTrigger: st })
    },
    { scope: sectionRef }
  )

  // Cards rise in whenever the result set changes
  const resultKey = results.map((r) => r.id).join(',') + `|${orientation}`
  useGSAP(
    () => {
      gsap.fromTo(
        '.gc-item',
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', stagger: 0.06, overwrite: true }
      )
    },
    { scope: sectionRef, dependencies: [resultKey] }
  )

  return (
    <section ref={sectionRef} id="collection" className="relative w-full bg-[#FFFDF9] pt-20 sm:pt-28 pb-24 sm:pb-32 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        {/* ============ Header ============ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end">
          <div className="lg:col-span-7">
            <div className="gc-fade flex items-center gap-4 mb-6">
              <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
              <span className="text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">
                {t('text01', "All paintings")}
                <span className="ml-2 normal-case tracking-normal italic font-master-heading font-medium text-[#6B615B] text-sm">
                  — {PAINTINGS.length}{t('text02', " originals")}
                </span>
              </span>
            </div>
            <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[0.98] text-[2.6rem] sm:text-6xl lg:text-[4.2rem]">
              <span className="block overflow-hidden pb-[0.08em]">
                <span className="gc-line block">{t('text03', "Find the one")}</span>
              </span>
              <span className="block overflow-hidden pb-[0.08em] pl-[0.6em]">
                <span className="gc-line block">
                  {t('text04', "that ")}<span className="italic font-medium text-[#904528]">{t('text05', "speaks")}</span>
                  <span className="text-[#D48D3B]">.</span>
                </span>
              </span>
            </h2>
          </div>
          <p className="gc-fade lg:col-span-5 lg:pb-3 max-w-md text-[15px] leading-relaxed text-[#5C534D]">
            {t('text06', "Filter by style, search an artist or a place, and sort by price. Every painting ships framed-ready with a certificate signed by the artist.")}
          </p>
        </div>

        {/* ============ Sticky filter bar ============ */}
        <div className="gc-fade sticky top-[84px] sm:top-[96px] lg:top-[108px] z-30 mt-10 sm:mt-12">
          <div className="rounded-[22px] bg-[#FFFDF9]/90 backdrop-blur-md border border-[#E8DDCF] shadow-[0_18px_40px_-28px_rgba(34,28,25,0.55)] p-2 sm:p-2.5 flex flex-col lg:flex-row lg:items-center gap-2">
            {/* Style chips */}
            <div className="relative flex-1 min-w-0">
              <ul
                role="tablist"
                aria-label="Painting styles"
                className="flex gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pr-6"
              >
                {[ALL, ...styles].map((s) => {
                  const active = style === s
                  const empty = counts[s] === 0
                  return (
                    <li key={s} className="shrink-0">
                      <button
                        type="button"
                        role="tab"
                        aria-selected={active}
                        disabled={empty}
                        onClick={() => setStyle(s)}
                        className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-[12.5px] font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                          active ? 'bg-[#221C19] text-white' : 'text-[#4F4640] hover:bg-[#F3ECE1]'
                        }`}
                      >
                        {s}
                        <span className={`text-[10px] tabular-nums ${active ? 'text-white/60' : 'text-[#ADA29A]'}`}>{counts[s]}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
              <span className="pointer-events-none absolute right-0 inset-y-0 w-8 bg-gradient-to-l from-[#FFFDF9] to-transparent lg:hidden" />
            </div>

            <div className="flex items-center gap-2">
              {/* Search */}
              <label className="relative flex-1 lg:flex-none">
                <span className="sr-only">{t('text07', "Search paintings")}</span>
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7F76]">
                  <SearchIcon />
                </span>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search title, artist, place…"
                  className="w-full lg:w-60 h-10 pl-10 pr-3 rounded-full bg-[#F7F2EA] border border-transparent text-[13px] text-[#221C19] placeholder:text-[#ADA29A] outline-none focus:bg-white focus:border-[#904528]/40 focus:ring-4 focus:ring-[#904528]/10 transition"
                />
              </label>

              {/* Orientation filter (Portrait / Landscape) */}
              <label className="relative shrink-0">
                <span className="sr-only">Filter by orientation</span>
                <select
                  value={orientation}
                  onChange={(e) => setOrientation(e.target.value)}
                  className="appearance-none h-10 pl-4 pr-9 rounded-full bg-[#F7F2EA] border border-transparent text-[13px] font-medium text-[#221C19] outline-none focus:border-[#904528]/40 focus:ring-4 focus:ring-[#904528]/10 cursor-pointer"
                >
                  {PAINTING_ORIENTATIONS.map((o) => (
                    <option key={o.key} value={o.key}>
                      {o.label} ({orientationCounts[o.key] ?? 0})
                    </option>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#8C7F76]">
                  <ChevronIcon />
                </span>
              </label>

              {/* Sort */}
              <label className="relative shrink-0">
                <span className="sr-only">{t('text08', "Sort paintings")}</span>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="appearance-none h-10 pl-4 pr-9 rounded-full bg-[#F7F2EA] border border-transparent text-[13px] font-medium text-[#221C19] outline-none focus:border-[#904528]/40 focus:ring-4 focus:ring-[#904528]/10 cursor-pointer"
                >
                  {PAINTING_SORTS.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.label}
                    </option>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#8C7F76]">
                  <ChevronIcon />
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Result line */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[13px] text-[#6B615B]" aria-live="polite">
            {t('text09', "Showing ")}<span className="font-semibold text-[#221C19]">{results.length}</span>{t('text10', " of ")}{PAINTINGS.length}{t('text11', " paintings")}
            {style !== ALL && (
              <>
                {' '}{t('text12', "in ")}<span className="font-semibold text-[#904528]">{style}</span>
              </>
            )}
            {orientation !== ALL && (
              <>
                {' '}· <span className="font-semibold text-[#904528] capitalize">{orientation}</span>
              </>
            )}
          </p>
          <div className="flex items-center gap-5">
            <label className="inline-flex items-center gap-2.5 cursor-pointer select-none text-[13px] text-[#4F4640]">
              <input type="checkbox" checked={availableOnly} onChange={(e) => setAvailableOnly(e.target.checked)} className="peer sr-only" />
              <span className="relative w-9 h-5 rounded-full bg-[#E3D9CB] transition-colors peer-checked:bg-[#904528] peer-focus-visible:ring-4 peer-focus-visible:ring-[#904528]/15 after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-4" />
              {t('text13', "Available only")}
            </label>
            {isFiltered && (
              <button type="button" onClick={clearAll} className="text-[13px] font-semibold text-[#904528] underline underline-offset-4 cursor-pointer">
                {t('text14', "Clear filters")}
              </button>
            )}
          </div>
        </div>

        {/* ============ Uniform frame grid ============ */}
        {results.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 lg:gap-x-8 gap-y-12 items-start">
            {results.map((art) => (
              <PaintingCard key={art.id} art={art} frameRatio={frameRatio} />
            ))}
          </div>
        ) : (
          <div className="mt-14 flex flex-col items-center text-center py-16">
            <span className="grid place-items-center w-28 h-32 border-[6px] border-[#D9CBB8] bg-[#FBF8F2] outline outline-1 outline-offset-4 outline-dashed outline-[#D9CBB8]">
              <span className="font-master-heading italic text-3xl text-[#D9CBB8]">?</span>
            </span>
            <h3 className="mt-8 font-master-heading text-3xl text-[#1C1613]">{t('text15', "An empty frame.")}</h3>
            <p className="mt-2 max-w-sm text-[14px] text-[#6B615B]">
              {t('text16', "Nothing matches yet. Try another style or a different search — or ask us to find it for you.")}
            </p>
            <button
              type="button"
              onClick={clearAll}
              className="mt-6 inline-flex items-center h-11 px-6 rounded-full bg-[#221C19] text-white text-[13px] font-semibold hover:bg-[#904528] transition-colors cursor-pointer"
            >
              {t('text17', "Clear filters")}
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
