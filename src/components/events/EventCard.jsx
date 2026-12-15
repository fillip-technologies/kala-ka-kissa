import { Link } from 'react-router-dom'
import { dateParts, dateRange, eventTypeLabel } from '../../data/events'

export const PinIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
)

export const ClockIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </svg>
)

/** White date badge: big day + short month. */
export function DateBadge({ iso, className = '' }) {
  const { day, month } = dateParts(iso)
  return (
    <span
      className={`flex flex-col items-center justify-center w-[68px] h-[72px] rounded-2xl bg-[#FFFDF9] shadow-[0_10px_24px_-10px_rgba(34,28,25,0.45)] ${className}`}
    >
      <span className="font-master-heading text-[1.9rem] leading-none text-[#904528]">{day}</span>
      <span className="mt-1 font-master-body text-[10px] font-bold tracking-[0.22em] uppercase text-[#221C19]">{month}</span>
    </span>
  )
}

/**
 * Image-led event card — homepage Events section and (later) /events.
 */
export default function EventCard({ event }) {
  const url = `/events/${event.slug}`
  const isRegister = event.bookingEnabled || event.cta === 'register'

  return (
    <article className="group h-full flex flex-col">
      <Link to={url} className="relative block aspect-[4/3] rounded-[24px] overflow-hidden bg-[#E4DCCF] shadow-[0_18px_40px_-22px_rgba(34,28,25,0.5)]">
        <img
          src={event.cover}
          alt={event.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.07]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />

        <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-white/95 font-master-body text-[10px] font-semibold tracking-[0.18em] uppercase text-[#904528]">
          {eventTypeLabel(event.type)}
        </span>

        <DateBadge iso={event.startDate} className="absolute left-4 bottom-4" />
      </Link>

      <div className="flex-1 pt-5 px-1 flex flex-col gap-2">
        {event.status && (
          <span className="inline-flex items-center gap-1.5 font-master-body text-[11px] font-semibold text-[#B4572F]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D48D3B] animate-pulse" />
            {event.status}
          </span>
        )}
        <Link to={url} className="w-fit">
          <h3 className="font-master-heading text-[1.55rem] leading-tight text-[#1C1613] transition-colors duration-300 group-hover:text-[#904528]">
            {event.title}
          </h3>
        </Link>

        <div className="flex flex-col gap-1 mb-3 font-master-body text-[13px] text-[#5C534D]">
          <span className="inline-flex items-center gap-2">
            <span className="text-[#904528]"><ClockIcon /></span>
            {dateRange(event.startDate, event.endDate)} · {event.time}
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="text-[#904528]"><PinIcon /></span>
            {event.venue}, {event.city}
          </span>
        </div>

        <div className="mt-auto pt-4 flex items-center justify-between border-t border-[#221C19]/12">
          <span className="font-master-body text-[15px] font-semibold text-[#221C19]">{event.price}</span>
          <Link
            to={isRegister ? url : '/enquire?topic=Events%20%26%20workshops#enquiry-form'}
            className="group/cta inline-flex items-center gap-2 font-master-body text-[11px] font-semibold tracking-[0.24em] uppercase text-[#221C19] hover:text-[#904528] transition-colors"
          >
            {event.bookingEnabled ? 'Book tickets' : isRegister ? 'Register' : 'Enquire'}
            <span className="grid place-items-center w-8 h-8 rounded-full border border-[#221C19]/20 transition-all duration-300 group-hover/cta:bg-[#904528] group-hover/cta:border-[#904528] group-hover/cta:text-white">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
          </Link>
        </div>
      </div>
    </article>
  )
}
