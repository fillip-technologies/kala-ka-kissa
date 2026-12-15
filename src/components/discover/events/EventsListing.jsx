import { useEffect, useMemo, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../animations'
import { apiRequest, PUBLIC_ENDPOINTS } from '../../../api/client'
import { canvasTextureStyle } from '../../../constants/canvasTexture'
import { EVENTS_BY_DATE, EVENT_TYPES } from '../../../data/events'
import EventCard from '../../events/EventCard'
import { useSection } from '../../../context/useSiteContent'

const ALL = 'all'
const isFree = (e) => (e.bookingEnabled ? Number(e.ticketPrice) === 0 : /free/i.test(e.price || ''))
const monthKey = (iso) => String(iso || '').slice(0, 7)
const monthLabel = (key) => new Date(`${key}-01T00:00:00`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
)

/**
 * Exhibitions & Events page — all events (#all-events).
 * Filters: kind tabs with counts, city select, "Free only" toggle and a search line.
 * Results are grouped by month (serif month heading + count) in a 3-up grid of the
 * image-led EventCard used on the homepage.
 */
export default function EventsListing() {
  const cms = useSection('page-events-events-listing')
  const sectionRef = useRef(null)
  const [eventsList, setEventsList] = useState(EVENTS_BY_DATE)
  const [type, setType] = useState(ALL)
  const [city, setCity] = useState(ALL)
  const [freeOnly, setFreeOnly] = useState(false)
  const [query, setQuery] = useState('')

  useEffect(() => {
    let live = true
    apiRequest(PUBLIC_ENDPOINTS.EVENTS)
      .then((res) => {
        if (live && Array.isArray(res.data)) {
          setEventsList([...res.data].sort((a, b) => String(a.startDate).localeCompare(String(b.startDate))))
        }
      })
      .catch(() => {})
    return () => { live = false }
  }, [])

  const cities = useMemo(() => [...new Set(eventsList.map((e) => e.city).filter(Boolean))].sort(), [eventsList])

  const counts = useMemo(() => {
    const c = { [ALL]: eventsList.length }
    EVENT_TYPES.forEach((t) => t.key !== ALL && (c[t.key] = eventsList.filter((e) => e.type === t.key).length))
    return c
  }, [eventsList])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return eventsList.filter((e) => {
      if (type !== ALL && e.type !== type) return false
      if (city !== ALL && e.city !== city) return false
      if (freeOnly && !isFree(e)) return false
      if (!q) return true
      return [e.title, e.description, e.venue, e.city].some((f) => String(f || '').toLowerCase().includes(q))
    })
  }, [eventsList, type, city, freeOnly, query])

  // Group by the month each event starts in
  const groups = useMemo(() => {
    const map = new Map()
    results.forEach((e) => {
      const k = monthKey(e.startDate)
      if (!map.has(k)) map.set(k, [])
      map.get(k).push(e)
    })
    return [...map.entries()]
  }, [results])

  const reset = () => {
    setType(ALL)
    setCity(ALL)
    setFreeOnly(false)
    setQuery('')
  }

  useGSAP(
    () => {
      const st = { trigger: sectionRef.current, start: 'top 75%' }
      gsap.from('.el-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.el-fade', { y: 22, opacity: 0, duration: 0.8, stagger: 0.08, delay: 0.2, ease: 'power3.out', scrollTrigger: st })
    },
    { scope: sectionRef }
  )

  const resultKey = results.map((r) => r.id).join(',')
  useGSAP(
    () => {
      gsap.fromTo('.el-month', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', stagger: 0.08, overwrite: true })
      gsap.fromTo('.el-card', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.06, overwrite: true })
    },
    { scope: sectionRef, dependencies: [resultKey] }
  )

  const pill = (active) =>
    `h-10 px-4 rounded-full border text-[13.5px] font-medium transition-colors cursor-pointer ${
      active ? 'bg-[#221C19] border-[#221C19] text-white' : 'bg-[#FFFDF9]/70 border-[#E3D7C6] text-[#4F4640] hover:border-[#904528]/60'
    }`

  return (
    <section ref={sectionRef} id="all-events" className="relative w-full font-master-body py-20 sm:py-28 scroll-mt-24" style={canvasTextureStyle}>
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        {/* ============ Header ============ */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div>
            <div className="el-fade flex items-center gap-4 mb-6">
              <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
              <span className="text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">
                {cms('text01', "All events")}
                <span className="ml-2 normal-case tracking-normal italic font-master-heading font-medium text-[#6B615B] text-sm">— {eventsList.length}{cms('text02', " coming up")}</span>
              </span>
            </div>
            <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[0.98] text-[2.6rem] sm:text-6xl lg:text-[4.2rem]">
              <span className="block overflow-hidden pb-[0.08em]">
                <span className="el-line block">{cms('text03', "Pick your")}</span>
              </span>
              <span className="block overflow-hidden pb-[0.08em] pl-[0.6em]">
                <span className="el-line block">
                  <span className="italic font-medium text-[#904528]">{cms('text04', "evening")}</span>
                  <span className="text-[#D48D3B]">.</span>
                </span>
              </span>
            </h2>
          </div>
          <p className="el-fade max-w-xs lg:text-right text-sm sm:text-[15px] leading-relaxed text-[#5C534D] lg:pb-3">
            {cms('text05', "Filter by kind of event or city, or search for a venue or artist.")}
          </p>
        </div>

        {/* ============ Filters ============ */}
        <div className="el-fade mt-10 sm:mt-12 flex flex-col gap-4">
          <ul className="flex gap-2 overflow-x-auto -mx-6 px-6 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Kind of event">
            {EVENT_TYPES.map((t) => {
              const active = type === t.key
              return (
                <li key={t.key} className="shrink-0">
                  <button type="button" onClick={() => setType(t.key)} aria-pressed={active} className={pill(active)}>
                    {t.label} <span className={`ml-0.5 text-[11px] ${active ? 'text-white/60' : 'text-[#ADA29A]'}`}>{counts[t.key]}</span>
                  </button>
                </li>
              )
            })}
          </ul>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <label className="relative sm:w-52">
              <span className="sr-only">{cms('text06', "City")}</span>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full h-10 pl-4 pr-10 rounded-full bg-[#FFFDF9] border border-[#E3D7C6] text-[14px] text-[#221C19] outline-none appearance-none cursor-pointer focus:border-[#904528]/50 focus:ring-4 focus:ring-[#904528]/10 transition"
              >
                <option value={ALL}>{cms('text07', "All cities")}</option>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <svg className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#8C7F76]" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </label>

            <button type="button" onClick={() => setFreeOnly((v) => !v)} aria-pressed={freeOnly} className={`${pill(freeOnly)} sm:w-auto inline-flex items-center justify-center gap-2`}>
              <span className={`w-4 h-4 rounded-full border grid place-items-center ${freeOnly ? 'border-white bg-white text-[#221C19]' : 'border-[#CFC6BC]'}`}>
                {freeOnly && (
                  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m5 12 5 5L20 7" />
                  </svg>
                )}
              </span>
              {cms('text08', "Free only")}
            </button>

            <label className="relative sm:ml-auto sm:w-64">
              <span className="sr-only">{cms('text09', "Search events")}</span>
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8C7F76]">
                <SearchIcon />
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search events or venues"
                className="w-full h-10 pl-11 pr-4 rounded-full bg-[#FFFDF9] border border-[#E3D7C6] text-[14px] text-[#221C19] placeholder:text-[#ADA29A] outline-none focus:border-[#904528]/50 focus:ring-4 focus:ring-[#904528]/10 transition"
              />
            </label>
          </div>
        </div>

        {/* ============ Months ============ */}
        {groups.length ? (
          <div className="mt-12 sm:mt-14 space-y-16 sm:space-y-20">
            {groups.map(([key, list]) => (
              <div key={key}>
                <div className="el-month flex items-baseline gap-4">
                  <h3 className="font-master-heading text-[1.8rem] sm:text-[2.3rem] leading-none text-[#1C1613]">{monthLabel(key)}</h3>
                  <span className="flex-1 h-px bg-[#221C19]/12 translate-y-[-0.35em]" />
                  <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#904528]">
                    {list.length}{cms('text10', " event")}{list.length === 1 ? '' : 's'}
                  </span>
                </div>
                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 lg:gap-x-9 gap-y-12">
                  {list.map((e) => (
                    <div key={e.id} className="el-card">
                      <EventCard event={e} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-16 py-16 text-center border-y border-[#221C19]/10">
            <p className="font-master-heading text-2xl text-[#1C1613]">{cms('text11', "No events match that.")}</p>
            <button
              type="button"
              onClick={reset}
              className="mt-4 text-[13px] font-semibold text-[#221C19] underline decoration-[#D48D3B] decoration-2 underline-offset-[6px] hover:text-[#904528] cursor-pointer"
            >
              {cms('text12', "Show all events")}
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
