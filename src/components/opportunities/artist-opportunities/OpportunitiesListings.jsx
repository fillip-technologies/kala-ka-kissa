import { useSection } from '../../../context/usePublicData.js'
import { usePublicData } from '../../../context/usePublicData.js'
import { useMemo, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../animations'
import { canvasTextureStyle } from '../../../constants/canvasTexture'
import { DISCIPLINES, OPPORTUNITY_TYPES, daysLeft } from '../../../data/opportunities'
import OpportunityCard from './OpportunityCard'

const ALL = 'all'
const DEADLINES = [
  { key: ALL, label: 'Any time' },
  { key: 'week', label: 'This week', max: 7 },
  { key: 'month', label: 'This month', max: 31 },
]
const MODES = ['On-site', 'Online', 'Hybrid']

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
)
const Chevron = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m6 9 6 6 6-6" />
  </svg>
)

const selectCls =
  'appearance-none h-10 pl-4 pr-9 rounded-full bg-[#FFFDF9] border border-[#E3D7C6] text-[13px] font-medium text-[#221C19] outline-none focus:border-[#904528]/50 focus:ring-4 focus:ring-[#904528]/10 cursor-pointer'

function Select({ label, value, onChange, children }) {
  return (
    <label className="relative shrink-0">
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={selectCls}>
        {children}
      </select>
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#8C7F76]">
        <Chevron />
      </span>
    </label>
  )
}

/**
 * Artist Opportunities page — all listings (#listings).
 * Art-form pills (with counts), search, type, deadline window, format, sort and show-closed.
 * Image-led cards, 3 per row on desktop.
 */
export default function OpportunitiesListings() {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-opportunities-opportunities-listings')


  // Live API records; the visual markup below is unchanged.
  const { opportunities } = usePublicData()


  const sectionRef = useRef(null)
  const [now] = useState(() => Date.now())
  const [discipline, setDiscipline] = useState(ALL)
  const [query, setQuery] = useState('')
  const [type, setType] = useState(ALL)
  const [deadline, setDeadline] = useState(ALL)
  const [mode, setMode] = useState(ALL)
  const [sort, setSort] = useState('soonest')
  const [showClosed, setShowClosed] = useState(false)

  const all = useMemo(() => opportunities.map((o) => ({ ...o, left: daysLeft(o.deadline, now) })), [now, opportunities])
  const openCount = all.filter((o) => o.left >= 0).length

  const counts = useMemo(() => {
    const pool = all.filter((o) => showClosed || o.left >= 0)
    const c = { [ALL]: pool.length }
    DISCIPLINES.forEach((d) => d.key !== ALL && (c[d.key] = pool.filter((o) => o.disciplines.includes(d.key)).length))
    return c
  }, [all, showClosed])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const range = DEADLINES.find((d) => d.key === deadline)
    const list = all.filter((o) => {
      if (!showClosed && o.left < 0) return false
      if (discipline !== ALL && !o.disciplines.includes(discipline)) return false
      if (type !== ALL && o.type !== type) return false
      if (mode !== ALL && o.mode !== mode) return false
      if (range?.max != null && (o.left < 0 || o.left > range.max)) return false
      if (!q) return true
      return [o.title, o.organiser, o.location, o.description ?? ''].some((f) => f.toLowerCase().includes(q))
    })
    // Open first, then by deadline
    return list.sort((a, b) => {
      const ca = a.left < 0
      const cb = b.left < 0
      if (ca !== cb) return ca ? 1 : -1
      return sort === 'latest' ? b.left - a.left : a.left - b.left
    })
  }, [all, query, discipline, type, mode, deadline, sort, showClosed])

  const isFiltered = discipline !== ALL || query.trim() || type !== ALL || deadline !== ALL || mode !== ALL
  const clearAll = () => {
    setDiscipline(ALL)
    setQuery('')
    setType(ALL)
    setDeadline(ALL)
    setMode(ALL)
  }

  useGSAP(
    () => {
      const st = { trigger: sectionRef.current, start: 'top 75%' }
      gsap.from('.ol-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.ol-fade', { y: 22, opacity: 0, duration: 0.8, stagger: 0.08, delay: 0.2, ease: 'power3.out', scrollTrigger: st })
    },
    { scope: sectionRef }
  )

  const resultKey = results.map((r) => r.id).join(',')
  useGSAP(
    () => {
      gsap.fromTo('.ol-card', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.06, overwrite: true })
    },
    { scope: sectionRef, dependencies: [resultKey] }
  )

  return (
    <section ref={sectionRef} id="listings" className="relative w-full font-master-body py-20 sm:py-28 scroll-mt-24" style={canvasTextureStyle}>
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        {/* ============ Header ============ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end">
          <div className="lg:col-span-7">
            <div className="ol-fade flex items-center gap-4 mb-6">
              <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
              <span className="text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">{pageCopy('text01', "All opportunities")}<span className="ml-2 normal-case tracking-normal italic font-master-heading font-medium text-[#6B615B] text-sm">— {openCount}{pageCopy('text02', " open")}</span>
              </span>
            </div>
            <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[0.98] text-[2.6rem] sm:text-6xl lg:text-[4.2rem]">
              <span className="block overflow-hidden pb-[0.08em]">
                <span className="ol-line block">{pageCopy('text03', "Find your")}</span>
              </span>
              <span className="block overflow-hidden pb-[0.08em] pl-[0.6em]">
                <span className="ol-line block">{pageCopy('text04', "next ")}<span className="italic font-medium text-[#904528]">{pageCopy('text05', "role")}</span>
                  <span className="text-[#D48D3B]">.</span>
                </span>
              </span>
            </h2>
          </div>
          <p className="ol-fade lg:col-span-5 lg:pb-3 max-w-md text-[15px] leading-relaxed text-[#5C534D]">{pageCopy('text06', "Every listing is checked by our team before it goes live. Filter by your art form, the kind of call and how soon it closes.")}</p>
        </div>

        {/* ============ Filters ============ */}
        <div className="ol-fade mt-12 space-y-4">
          <ul className="flex gap-2 overflow-x-auto -mx-6 px-6 sm:mx-0 sm:px-0 sm:flex-wrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Art forms">
            {DISCIPLINES.map((d) => {
              const active = discipline === d.key
              return (
                <li key={d.key} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setDiscipline(d.key)}
                    aria-pressed={active}
                    disabled={!counts[d.key]}
                    className={`inline-flex items-center gap-1.5 h-10 px-4 rounded-full border text-[13.5px] font-medium whitespace-nowrap transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      active ? 'bg-[#221C19] border-[#221C19] text-white' : 'bg-[#FFFDF9] border-[#E3D7C6] text-[#4F4640] hover:border-[#904528]/60'
                    }`}
                  >
                    {d.label}
                    <span className={`text-[11px] ${active ? 'text-white/60' : 'text-[#ADA29A]'}`}>{counts[d.key]}</span>
                  </button>
                </li>
              )
            })}
          </ul>

          <div className="flex flex-col lg:flex-row lg:items-center gap-3 pt-4 border-t border-[#221C19]/10">
            <label className="relative lg:w-72">
              <span className="sr-only">{pageCopy('text07', "Search opportunities")}</span>
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8C7F76]">
                <SearchIcon />
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title, organiser or city"
                className="w-full h-10 pl-11 pr-4 rounded-full bg-[#FFFDF9] border border-[#E3D7C6] text-[14px] text-[#221C19] placeholder:text-[#ADA29A] outline-none focus:border-[#904528]/50 focus:ring-4 focus:ring-[#904528]/10 transition"
              />
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <Select label="Type" value={type} onChange={setType}>
                <option value={ALL}>{pageCopy('text08', "All types")}</option>
                {Object.entries(OPPORTUNITY_TYPES).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </Select>
              <Select label="Format" value={mode} onChange={setMode}>
                <option value={ALL}>{pageCopy('text09', "Any format")}</option>
                {MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </Select>
              <div className="flex gap-1.5">
                {DEADLINES.map((d) => (
                  <button
                    key={d.key}
                    type="button"
                    onClick={() => setDeadline(d.key)}
                    aria-pressed={deadline === d.key}
                    className={`h-10 px-3.5 rounded-full text-[12.5px] font-medium transition-colors cursor-pointer ${
                      deadline === d.key ? 'bg-[#904528] text-white' : 'bg-[#FFFDF9] border border-[#E3D7C6] text-[#4F4640] hover:border-[#904528]/60'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between lg:justify-end gap-5 lg:ml-auto">
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none whitespace-nowrap text-[13px] text-[#4F4640]">
                <input type="checkbox" checked={showClosed} onChange={(e) => setShowClosed(e.target.checked)} className="peer sr-only" />
                <span className="relative w-9 h-5 rounded-full bg-[#DCD1C2] transition-colors peer-checked:bg-[#904528] peer-focus-visible:ring-4 peer-focus-visible:ring-[#904528]/15 after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-4" />{pageCopy('text10', "Show closed")}</label>
              <Select label="Sort" value={sort} onChange={setSort}>
                <option value="soonest">{pageCopy('text11', "Closing soonest")}</option>
                <option value="latest">{pageCopy('text12', "Latest deadline")}</option>
              </Select>
            </div>
          </div>
        </div>

        {/* Result line */}
        <div className="mt-6 flex items-center justify-between gap-3 text-[13px] text-[#6B615B]" aria-live="polite">
          <p>{pageCopy('text13', "Showing ")}<span className="font-semibold text-[#221C19]">{results.length}</span> {results.length === 1 ? 'opportunity' : 'opportunities'}
          </p>
          {isFiltered && (
            <button type="button" onClick={clearAll} className="font-semibold text-[#904528] underline underline-offset-4 cursor-pointer">{pageCopy('text14', "Clear filters")}</button>
          )}
        </div>

        {/* ============ Grid ============ */}
        {results.length ? (
          <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {results.map((o) => (
              <li key={o.id}>
                <OpportunityCard opp={o} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="py-20 text-center">
            <h3 className="font-master-heading text-3xl text-[#1C1613]">{pageCopy('text15', "No calls match right now")}<span className="text-[#D48D3B]">.</span>
            </h3>
            <p className="mt-2 text-[14px] text-[#6B615B]">{pageCopy('text16', "New opportunities are added every week — try another art form or a wider deadline.")}</p>
            <button
              type="button"
              onClick={clearAll}
              className="mt-6 inline-flex items-center h-11 px-6 rounded-full bg-[#221C19] text-white text-[13px] font-semibold hover:bg-[#904528] transition-colors cursor-pointer"
            >{pageCopy('text17', "Clear filters")}</button>
          </div>
        )}
      </div>
    </section>
  )
}
