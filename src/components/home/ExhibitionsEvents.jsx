import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../animations'
import EventCard, { DateBadge, PinIcon, ClockIcon } from '../events/EventCard'
import { events, dateParts, dateRange, eventTypeLabel } from '../../data/events'
import { canvasTextureStyle } from '../../constants/canvasTexture'
import { useSection } from '../../context/useSiteContent'

/** Live countdown parts until an ISO date (local midnight). */
function useCountdown(iso) {
  const target = new Date(`${iso}T00:00:00`).getTime()
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  const diff = Math.max(0, target - now)
  return {
    started: diff === 0,
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    mins: Math.floor((diff / 60000) % 60),
    secs: Math.floor((diff / 1000) % 60),
  }
}

const pad = (n) => String(n).padStart(2, '0')

/**
 * Homepage Section 8 — Exhibitions & Events (Req. 2.5)
 * Featured next event (with live countdown) + three upcoming event cards.
 */
export default function ExhibitionsEvents() {
  const t = useSection('home-exhibitions-events')
  const sectionRef = useRef(null)

  const upcoming = [...events].sort((a, b) => a.startDate.localeCompare(b.startDate))
  const featured = upcoming[0]
  const next = upcoming.slice(1, 4)
  const { weekday } = dateParts(featured.startDate)
  const cd = useCountdown(featured.startDate)

  useGSAP(
    () => {
      const st = { trigger: sectionRef.current, start: 'top 72%' }
      gsap.from('.ev-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.ev-fade', { y: 20, opacity: 0, duration: 0.9, stagger: 0.1, delay: 0.3, scrollTrigger: st })

      // Featured: card rises, image wipes in, content staggers
      const featST = { trigger: '.ev-featured', start: 'top 78%' }
      gsap.from('.ev-featured', { y: 70, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: featST })
      gsap.fromTo(
        '.ev-feat-img',
        { clipPath: 'inset(0% 100% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, delay: 0.2, ease: 'power4.inOut', scrollTrigger: featST }
      )
      gsap.from('.ev-feat-img img', { scale: 1.3, duration: 1.8, delay: 0.2, ease: 'power3.out', scrollTrigger: featST })
      gsap.from('.ev-feat-item', { y: 30, opacity: 0, duration: 0.9, stagger: 0.08, delay: 0.5, ease: 'power3.out', scrollTrigger: featST })

      // Upcoming cards
      gsap.from('.ev-card', {
        y: 70,
        opacity: 0,
        duration: 1,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.ev-cards', start: 'top 85%' },
      })
    },
    { scope: sectionRef }
  )

  return (
    <section id="events"
      ref={sectionRef}
      className="relative w-full text-[#221C19] py-20 sm:py-28 md:py-32 overflow-hidden"
      style={canvasTextureStyle}
    >
      <div className="relative w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        {/* ================= Header ================= */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-12 sm:mb-16">
          <div className="max-w-3xl">
            <div className="ev-fade flex items-center gap-4 mb-6 sm:mb-8">
              <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
              <span className="font-master-body text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">
                {t('text01', "Exhibitions & Events")}
              </span>
              <span className="hidden sm:inline font-master-heading italic text-base text-[#8C7F76]">{t('text02', "— what's on")}</span>
            </div>

            <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[0.98] text-[3rem] sm:text-6xl md:text-[clamp(3.5rem,5vw,5.25rem)]">
              <span className="block overflow-hidden pb-[0.08em]">
                <span className="ev-line block">{t('text03', "Every kissa is better")}</span>
              </span>
              <span className="block overflow-hidden pb-[0.08em] pl-[0.9em]">
                <span className="ev-line block">
                  {t('text04', "told ")}<span className="italic font-medium text-[#904528]">{t('text05', "in person")}</span>
                  <span className="text-[#D48D3B]">.</span>
                </span>
              </span>
            </h2>
          </div>

          <div className="ev-fade flex flex-col items-start lg:items-end gap-5 lg:pb-3">
            <p className="max-w-xs lg:text-right font-master-body text-sm sm:text-[15px] leading-relaxed text-[#5C534D]">
              {t('text06', "Exhibitions, workshops, art fairs and performances — where the kisse leave the screen.")}
            </p>
            <Link
              to="/events"
              className="group/link inline-flex items-center gap-3 font-master-body text-[11px] font-semibold tracking-[0.3em] uppercase text-[#221C19]"
            >
              {t('text07', "Full calendar")}
              <span className="flex items-center text-[#904528] transition-transform duration-300 group-hover/link:translate-x-1.5">
                <span className="w-8 h-px bg-current" />
                <svg width="8" height="10" viewBox="0 0 8 10" fill="currentColor" aria-hidden="true">
                  <path d="M0 0l8 5-8 5z" />
                </svg>
              </span>
            </Link>
          </div>
        </div>

        {/* ================= Featured event ================= */}
        <article className="ev-featured grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] rounded-[28px] sm:rounded-[34px] overflow-hidden bg-[#FFFDF9] shadow-[0_35px_70px_-35px_rgba(34,28,25,0.45)] border border-[#E8E1D5]">
          {/* Image */}
          <Link to={`/events/${featured.slug}`} className="ev-feat-img group relative block min-h-[300px] sm:min-h-[400px] lg:min-h-[540px] overflow-hidden">
            <img
              src={featured.cover}
              alt={featured.title}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
            <span className="absolute top-5 left-5 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#904528] font-master-body text-[10px] font-bold tracking-[0.22em] uppercase text-white">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              {t('text08', "Next up")}
            </span>
            <DateBadge iso={featured.startDate} className="absolute left-5 bottom-5 w-[84px] h-[88px]" />
          </Link>

          {/* Content */}
          <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">
            <div className="ev-feat-item flex flex-wrap items-center gap-3">
              <span className="px-3 py-1 rounded-full border border-[#904528]/40 font-master-body text-[10px] font-semibold tracking-[0.18em] uppercase text-[#904528]">
                {eventTypeLabel(featured.type)}
              </span>
              <span className="font-master-body text-[11px] font-semibold tracking-[0.18em] uppercase text-[#8C7F76]">
                {weekday}
              </span>
            </div>

            <h3 className="ev-feat-item mt-4 font-master-heading text-[2.1rem] sm:text-5xl leading-[1.05] text-[#1C1613]">
              {featured.title}
            </h3>

            <p className="ev-feat-item mt-4 max-w-md font-master-body text-[15px] leading-relaxed text-[#5C534D]">
              {featured.description}
            </p>

            {/* Countdown */}
            <div className="ev-feat-item mt-7">
              <p className="font-master-body text-[10px] font-semibold tracking-[0.26em] uppercase text-[#8C7F76]">
                {cd.started ? 'Happening now' : 'Opens in'}
              </p>
              {!cd.started && (
                <div className="mt-3 grid grid-cols-4 max-w-sm rounded-2xl bg-[#F5EFE6] border border-[#EAE2D6] divide-x divide-[#E3D9CB]">
                  {[
                    [cd.days, 'Days'],
                    [cd.hours, 'Hours'],
                    [cd.mins, 'Mins'],
                    [cd.secs, 'Secs'],
                  ].map(([v, l]) => (
                    <div key={l} className="flex flex-col items-center py-3">
                      <span className="font-master-heading text-[1.75rem] sm:text-3xl leading-none text-[#1C1613] tabular-nums">{pad(v)}</span>
                      <span className="mt-1.5 font-master-body text-[9px] font-semibold tracking-[0.2em] uppercase text-[#8C7F76]">{l}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Meta */}
            <div className="ev-feat-item mt-7 flex flex-col gap-2 font-master-body text-sm text-[#4F4640]">
              <span className="inline-flex items-center gap-2.5">
                <span className="text-[#904528]"><ClockIcon /></span>
                {dateRange(featured.startDate, featured.endDate)} · {featured.time}
              </span>
              <span className="inline-flex items-center gap-2.5">
                <span className="text-[#904528]"><PinIcon /></span>
                {featured.venue}, {featured.city}
              </span>
            </div>

            {/* Actions */}
            <div className="ev-feat-item mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link
                to={featured.bookingEnabled || featured.cta === 'register' ? `/events/${featured.slug}` : '/enquire?topic=Events%20%26%20workshops#enquiry-form'}
                className="inline-flex items-center gap-3 h-12 px-7 rounded-full bg-[#221C19] text-white font-master-body text-[13px] font-semibold tracking-wide shadow-[0_12px_24px_-12px_rgba(34,28,25,0.7)] hover:bg-[#904528] transition-colors duration-300"
              >
                {featured.bookingEnabled ? 'Book tickets' : featured.cta === 'register' ? 'Register now' : 'Enquire'}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
              <span className="font-master-body text-[15px] font-semibold text-[#221C19]">{featured.price}</span>
            </div>
          </div>
        </article>

        {/* ================= Upcoming ================= */}
        <div className="mt-16 sm:mt-20">
          <div className="flex items-center gap-6 mb-8 sm:mb-10">
            <h3 className="font-master-heading text-3xl sm:text-4xl text-[#1C1613] shrink-0">
              {t('text09', "Also ")}<span className="italic text-[#904528]">{t('text10', "coming up")}</span>
            </h3>
            <span className="h-px flex-1 bg-[#221C19]/15" />
          </div>

          <div className="ev-cards grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {next.map((ev) => (
              <div key={ev.id} className="ev-card h-full">
                <EventCard event={ev} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
