import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../animations'
import { apiRequest, PUBLIC_ENDPOINTS } from '../../../api/client'
import { EVENTS_BY_DATE, dateRange, eventTypeLabel, isOnNow } from '../../../data/events'
import { useSection } from '../../../context/useSiteContent'

const BG = '#FFFDF9'
const ENQUIRE = '/enquire?topic=Events%20%26%20workshops#enquiry-form'
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const pad = (n) => String(n).padStart(2, '0')
const isoOf = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`
const todayIso = () => {
  const t = new Date()
  return isoOf(t.getFullYear(), t.getMonth(), t.getDate())
}
const endOf = (e) => e.endDate ?? e.startDate

function buildMonths(list) {
  if (!list.length) {
    const now = new Date()
    return [{ y: now.getFullYear(), m: now.getMonth() }]
  }
  const first = new Date(`${list[0].startDate}T00:00:00`)
  const last = new Date(`${list.reduce((a, e) => (endOf(e) > a ? endOf(e) : a), list[0].startDate)}T00:00:00`)
  const out = []
  for (let d = new Date(first.getFullYear(), first.getMonth(), 1); d <= last; d.setMonth(d.getMonth() + 1)) {
    out.push({ y: d.getFullYear(), m: d.getMonth() })
  }
  return out.length ? out : [{ y: first.getFullYear(), m: first.getMonth() }]
}

const monthName = ({ y, m }, style = 'long') => new Date(y, m, 1).toLocaleDateString('en-IN', { month: style, ...(style === 'long' ? { year: 'numeric' } : {}) })

/** Calendar cells (Monday first) for one month; blanks are null. */
const cellsFor = ({ y, m }, list) => {
  const lead = (new Date(y, m, 1).getDay() + 6) % 7
  const days = new Date(y, m + 1, 0).getDate()
  const cells = Array.from({ length: lead }, () => null)
  for (let d = 1; d <= days; d++) {
    const iso = isoOf(y, m, d)
    cells.push({
      d,
      iso,
      starts: list.filter((e) => e.startDate === iso),
      running: list.filter((e) => e.startDate < iso && endOf(e) >= iso),
    })
  }
  while (cells.length % 7) cells.push(null)
  return cells
}

const Arrow = ({ size = 16, flip = false }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={flip ? { transform: 'scaleX(-1)' } : undefined}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)
const Pin = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
)

/**
 * Exhibitions & Events page — hero ("the calendar"). Light and bright, no dark overlays.
 * Left: eyebrow, masked headline, copy, CTAs, then a bright card for the selected event
 * (photo, type, On now / status, title, dates, venue, price, Register / Enquire) and stats.
 * Right: a big month calendar. Event start days are filled with the event's photo; days a
 * multi-day event is still running are tinted terracotta; today is ringed. Month tabs and
 * arrows switch months (cells pop in). Hover / tap / focus an event day to show it on the left.
 */
export default function EventsHero({ isReady = true }) {
  const cms = useSection('page-events-events-hero')
  const sectionRef = useRef(null)
  const today = todayIso()
  const [eventsList, setEventsList] = useState(EVENTS_BY_DATE)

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

  const months = useMemo(() => buildMonths(eventsList), [eventsList])
  const stats = useMemo(
    () => [
      { value: String(eventsList.length), label: 'Upcoming' },
      { value: String(new Set(eventsList.map((e) => e.city)).size), label: 'Cities' },
      { value: String(new Set(eventsList.map((e) => e.type)).size), label: 'Kinds' },
    ],
    [eventsList],
  )

  const [selectedId, setSelectedId] = useState(() => (EVENTS_BY_DATE.find((e) => isOnNow(e)) ?? EVENTS_BY_DATE[0])?.id ?? null)
  const [monthIdx, setMonthIdx] = useState(() => {
    const initialMonths = buildMonths(EVENTS_BY_DATE)
    const busy = initialMonths.map((mo) => cellsFor(mo, EVENTS_BY_DATE).filter((c) => c && (c.starts.length || c.running.length)).length)
    return Math.max(0, busy.indexOf(Math.max(...busy)))
  })

  const safeMonthIdx = Math.min(monthIdx, Math.max(0, months.length - 1))
  const month = months[safeMonthIdx]
  const cells = useMemo(() => cellsFor(month, eventsList), [month, eventsList])
  const selected = eventsList.find((e) => e.id === selectedId) || eventsList.find((e) => isOnNow(e)) || eventsList[0] || null
  const live = selected ? isOnNow(selected) : false
  const monthCount = eventsList.filter((e) => {
    const s = e.startDate.slice(0, 7)
    const en = endOf(e).slice(0, 7)
    const key = `${month.y}-${pad(month.m + 1)}`
    return s <= key && en >= key
  }).length

  useGSAP(
    () => {
      if (!isReady) return
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.from('.eh-eyebrow-line', { scaleX: 0, transformOrigin: 'left center', duration: 0.8 })
        .from('.eh-eyebrow-text', { y: 14, opacity: 0, duration: 0.7 }, '-=0.5')
        .from('.eh-line', { yPercent: 115, rotateZ: 1.2, duration: 1.15, ease: 'power4.out', stagger: 0.14 }, '-=0.5')
        .from('.eh-copy', { y: 22, opacity: 0, duration: 0.8, stagger: 0.08 }, '-=0.75')
        .from('.eh-cal', { y: 60, rotate: 1.5, opacity: 0, duration: 1.3, ease: 'expo.out' }, 0.25)
    },
    { dependencies: [isReady], scope: sectionRef }
  )

  return (
    <section ref={sectionRef} id="events-hero" className="relative w-full overflow-hidden font-master-body" style={{ backgroundColor: BG }}>
      <style>{`
        @keyframes eh-pop { from { opacity: 0; transform: scale(.7) } to { opacity: 1; transform: none } }
        @keyframes eh-in { from { opacity: 0; transform: translateY(12px) } to { opacity: 1; transform: none } }
        .eh-cell { animation: eh-pop .5s cubic-bezier(.22,1.3,.36,1) both }
        .eh-swap > * { animation: eh-in .6s cubic-bezier(.22,1,.36,1) both }
        .eh-swap > *:nth-child(2) { animation-delay: .06s }
        @media (prefers-reduced-motion: reduce) { .eh-cell, .eh-swap > * { animation: none } }
      `}</style>

      {/* soft warm glow behind the calendar */}
      <span className="pointer-events-none absolute -right-40 top-10 w-[720px] h-[720px] rounded-full bg-[radial-gradient(circle,rgba(240,184,119,0.22),transparent_65%)]" aria-hidden="true" />

      <div className="relative max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-12 items-center pt-36 sm:pt-44 lg:pt-40 pb-20 sm:pb-24">
        {/* ============ Text + selected event ============ */}
        <div className="lg:col-span-5 relative z-10">
          <div className="flex items-center gap-3 mb-5 sm:mb-7">
            <span className="eh-eyebrow-line block w-10 sm:w-14 h-px bg-[#904528]" />
            <span className="eh-eyebrow-text text-[11px] sm:text-xs font-semibold tracking-[0.28em] uppercase text-[#904528]">
              {cms('text01', "Exhibitions & Events")}
              <span className="ml-2 normal-case tracking-normal italic font-master-heading font-medium text-[#6B615B] text-sm">{cms('text02', "— the calendar")}</span>
            </span>
          </div>

          <h1 className="font-master-heading font-semibold tracking-tight text-[#1C1613] leading-[1.02] text-[2.75rem] sm:text-6xl lg:text-[3.9rem] xl:text-[4.5rem]">
            <span className="block overflow-hidden pb-2">
              <span className="eh-line inline-block">{cms('text03', "Come see it")}</span>
            </span>
            <span className="block overflow-hidden pb-2 pl-[8%] sm:pl-[12%]">
              <span className="eh-line inline-block">
                {cms('text04', "in ")}<em className="italic font-bold text-[#904528]">{cms('text05', "person")}</em>
                <span className="text-[#D48D3B]">.</span>
              </span>
            </span>
          </h1>

          <p className="eh-copy mt-6 max-w-md text-[15px] sm:text-base leading-relaxed text-[#6B615B]">
            {cms('text06', "Exhibitions, workshops, art fairs, competitions and evenings of music and dance — pick a date and come meet the artists.")}
          </p>

          <div className="eh-copy mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a
              href="#all-events"
              className="group inline-flex items-center gap-3 h-12 px-7 rounded-full bg-[#904528] text-white text-[13px] font-semibold tracking-wide shadow-[0_14px_28px_-14px_rgba(144,69,40,0.8)] hover:bg-[#7b381e] transition-colors"
            >
              {cms('text07', "See what's on")}
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                <Arrow />
              </span>
            </a>
            <Link to={ENQUIRE} className="text-[13px] font-semibold text-[#221C19] underline decoration-[#D48D3B] decoration-2 underline-offset-[6px] hover:text-[#904528] transition-colors">
              {cms('text08', "Host an event with us")}
            </Link>
          </div>

          {/* Selected event */}
          <div className="eh-copy mt-10">
            <p className="text-[10px] font-semibold tracking-[0.26em] uppercase text-[#8C7F76]">{cms('text09', "Selected date")}</p>
            {selected ? (
              <div key={selected.id} className="eh-swap mt-3 flex gap-4 p-3 pr-4 rounded-[22px] bg-[#FFFDF9] border border-[#EADFCF] shadow-[0_24px_50px_-36px_rgba(34,28,25,0.5)]">
                <div className="relative shrink-0 w-[104px] sm:w-[120px] aspect-[4/5] rounded-[16px] overflow-hidden bg-[#EDE7DC]">
                  <img src={selected.cover} alt="" className="w-full h-full object-cover" />
                  {(live || selected.status) && (
                    <span className="absolute left-1.5 right-1.5 bottom-1.5 flex items-center justify-center gap-1 h-6 rounded-full bg-[#FFFDF9]/95 text-[9.5px] font-bold text-[#221C19] truncate px-2">
                      <span className={`shrink-0 w-1.5 h-1.5 rounded-full animate-pulse ${live ? 'bg-[#3E9B57]' : 'bg-[#D48D3B]'}`} />
                      <span className="truncate">{live ? 'On now' : selected.status}</span>
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1 flex flex-col py-1">
                  <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#904528]">{eventTypeLabel(selected.type)}</p>
                  <h2 className="mt-1 font-master-heading text-[1.3rem] sm:text-[1.45rem] leading-[1.12] text-[#1C1613]">{selected.title}</h2>
                  <p className="mt-1.5 text-[12.5px] text-[#6B615B]">
                    {dateRange(selected.startDate, selected.endDate)} · {selected.time}
                  </p>
                  <p className="mt-0.5 inline-flex items-center gap-1.5 text-[12.5px] text-[#6B615B] truncate">
                    <span className="text-[#904528] shrink-0">
                      <Pin />
                    </span>
                    <span className="truncate">{selected.venue}, {selected.city}</span>
                  </p>
                  <div className="mt-auto pt-3 flex items-center justify-between gap-3">
                    <span className="text-[12.5px] font-semibold text-[#221C19]">{selected.price}</span>
                    <Link
                      to={selected.bookingEnabled || selected.cta === 'register' ? `/events/${selected.slug}` : ENQUIRE}
                      className="group inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#221C19] text-white text-[12.5px] font-semibold hover:bg-[#904528] transition-colors"
                    >
                      {selected.bookingEnabled ? 'Book tickets' : selected.cta === 'register' ? 'Register' : 'Enquire'}
                      <span className="transition-transform group-hover:translate-x-0.5">
                        <Arrow size={13} />
                      </span>
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-sm text-[#6B615B]">New exhibitions &amp; workshops will appear here soon.</p>
            )}
          </div>
        </div>

        {/* ============ Calendar ============ */}
        <div className="lg:col-span-7">
          <div className="eh-cal relative rounded-[30px] bg-[#FFFDF9] border border-[#EADFCF] p-4 sm:p-7 shadow-[0_50px_90px_-50px_rgba(34,28,25,0.45)]">
            {/* Header */}
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-master-heading text-[1.6rem] sm:text-[2.1rem] leading-none text-[#1C1613]">{monthName(month)}</p>
                <p className="mt-1.5 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#904528]">
                  {monthCount}{cms('text10', " event")}{monthCount === 1 ? '' : 's'}{cms('text11', " this month")}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMonthIdx((i) => Math.max(0, i - 1))}
                  disabled={safeMonthIdx === 0}
                  aria-label="Previous month"
                  className="grid place-items-center w-10 h-10 rounded-full border border-[#221C19]/15 text-[#221C19] hover:border-[#904528] hover:text-[#904528] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <Arrow size={14} flip />
                </button>
                <button
                  type="button"
                  onClick={() => setMonthIdx((i) => Math.min(months.length - 1, i + 1))}
                  disabled={safeMonthIdx === months.length - 1}
                  aria-label="Next month"
                  className="grid place-items-center w-10 h-10 rounded-full bg-[#221C19] text-white hover:bg-[#904528] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <Arrow size={14} />
                </button>
              </div>
            </div>

            {/* Month tabs */}
            <div className="mt-5 flex gap-1.5 p-1 rounded-full bg-[#F4EFE6] w-fit">
              {months.map((mo, i) => (
                <button
                  key={`${mo.y}-${mo.m}`}
                  type="button"
                  onClick={() => setMonthIdx(i)}
                  aria-pressed={i === safeMonthIdx}
                  className={`h-8 px-4 rounded-full text-[12.5px] font-semibold transition-colors cursor-pointer ${i === safeMonthIdx ? 'bg-[#FFFDF9] text-[#904528] shadow-sm' : 'text-[#6B615B] hover:text-[#221C19]'}`}
                >
                  {monthName(mo, 'short')}
                </button>
              ))}
            </div>

            {/* Weekdays */}
            <div className="mt-5 grid grid-cols-7 gap-1.5 sm:gap-2">
              {WEEKDAYS.map((w) => (
                <span key={w} className="text-center text-[9.5px] sm:text-[10.5px] font-semibold tracking-[0.16em] uppercase text-[#ADA29A]">
                  <span className="sm:hidden">{w[0]}</span>
                  <span className="hidden sm:inline">{w}</span>
                </span>
              ))}
            </div>

            {/* Days */}
            <div key={`${month.y}-${month.m}`} className="mt-2 grid grid-cols-7 gap-1.5 sm:gap-2">
              {cells.map((c, i) => {
                if (!c) return <span key={`b-${i}`} />
                const delay = { animationDelay: `${i * 14}ms` }
                const isToday = c.iso === today
                const past = c.iso < today
                const ev = c.starts[0]
                const run = c.running[0]

                if (ev) {
                  const on = ev.id === selectedId
                  return (
                    <button
                      key={c.iso}
                      type="button"
                      onMouseEnter={() => setSelectedId(ev.id)}
                      onFocus={() => setSelectedId(ev.id)}
                      onClick={() => setSelectedId(ev.id)}
                      aria-label={`${c.d} ${monthName(month, 'short')}: ${ev.title}`}
                      aria-pressed={on}
                      style={delay}
                      className={`eh-cell group relative aspect-square rounded-[12px] sm:rounded-[16px] overflow-hidden bg-[#EDE7DC] cursor-pointer transition-transform duration-300 hover:-translate-y-0.5 ${
                        on ? 'ring-[3px] ring-[#D48D3B] ring-offset-2 ring-offset-[#FFFDF9] z-10' : ''
                      }`}
                    >
                      <img src={ev.cover} alt="" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" draggable="false" />
                      <span className="absolute inset-0 bg-gradient-to-t from-[#1C1613]/55 via-transparent to-transparent" />
                      <span className="absolute top-1 left-1 sm:top-1.5 sm:left-1.5 grid place-items-center min-w-[20px] sm:min-w-[26px] h-[20px] sm:h-[26px] px-1 rounded-md sm:rounded-lg bg-[#FFFDF9] text-[10.5px] sm:text-[12.5px] font-bold text-[#1C1613]">{c.d}</span>
                      <span className="hidden md:block absolute inset-x-1.5 bottom-1.5 text-left text-[9.5px] font-semibold leading-tight text-white line-clamp-2">{ev.title.split(' — ')[0]}</span>
                    </button>
                  )
                }

                if (run) {
                  const on = run.id === selectedId
                  return (
                    <button
                      key={c.iso}
                      type="button"
                      onMouseEnter={() => setSelectedId(run.id)}
                      onFocus={() => setSelectedId(run.id)}
                      onClick={() => setSelectedId(run.id)}
                      aria-label={`${c.d} ${monthName(month, 'short')}: ${run.title} (continues)`}
                      style={delay}
                      className={`eh-cell relative aspect-square rounded-[12px] sm:rounded-[16px] grid place-items-center text-[12.5px] sm:text-[15px] font-semibold cursor-pointer transition-colors ${
                        on ? 'bg-[#F6E3D6] text-[#7b381e]' : 'bg-[#FAF1EA] text-[#904528] hover:bg-[#F6E3D6]'
                      } ${isToday ? 'ring-2 ring-[#904528]' : ''}`}
                    >
                      {c.d}
                      <span className="absolute bottom-1.5 sm:bottom-2 left-1/2 -translate-x-1/2 w-3 sm:w-4 h-[2px] rounded-full bg-[#D48D3B]" />
                    </button>
                  )
                }

                return (
                  <span
                    key={c.iso}
                    style={delay}
                    className={`eh-cell aspect-square rounded-[12px] sm:rounded-[16px] grid place-items-center text-[12.5px] sm:text-[15px] ${
                      isToday ? 'ring-2 ring-[#904528] text-[#904528] font-bold' : past ? 'text-[#CFC6BC]' : 'text-[#6B615B] bg-[#FAF6F0]'
                    }`}
                  >
                    {c.d}
                  </span>
                )
              })}
            </div>

            {/* Legend + stats */}
            <div className="mt-5 pt-4 border-t border-[#221C19]/8 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11.5px] text-[#6B615B]">
                <span className="inline-flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-[4px] bg-[#D48D3B]" />{cms('text12', " Event day")}
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-[4px] bg-[#F7ECE3] border border-[#EBD3C2]" />{cms('text13', " Still running")}
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-[4px] ring-2 ring-inset ring-[#904528]" />{cms('text14', " Today")}
                </span>
              </div>
              <dl className="flex items-center divide-x divide-[#221C19]/12">
                {stats.map((s, i) => (
                  <div key={s.label} className={`flex items-baseline gap-1.5 ${i === 0 ? 'pr-4' : 'px-4'}`}>
                    <dt className="sr-only">{s.label}</dt>
                    <dd className="font-master-heading text-xl text-[#1C1613]">{s.value}</dd>
                    <dd className="text-[9.5px] font-semibold tracking-[0.18em] uppercase text-[#8C7F76]">{s.label}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
