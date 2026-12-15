import { Link, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { apiRequest, PUBLIC_ENDPOINTS, endpoint } from '../../api/client'
import EventBookingPanel from '../../components/events/EventBookingPanel'
import { events, eventTypeLabel, dateRange } from '../../data/events'

const ENQUIRE = '/enquire?topic=Events%20%26%20workshops#enquiry-form'

const todayIso = () => {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
}

/** /events/:slug — one exhibition / workshop / fair with its details and how to join. */
export default function EventDetailPage() {
  const { slug } = useParams()
  const [liveEvent, setLiveEvent] = useState(null)
  const event = liveEvent?.slug === slug ? liveEvent : events.find((e) => e.slug === slug)
  useEffect(() => {
    let live = true
    apiRequest(endpoint(PUBLIC_ENDPOINTS.EVENTS_BY_SLUG, { slug })).then(result => { if (live) setLiveEvent(result.data) }).catch(() => {})
    return () => { live = false }
  }, [slug])

  if (!event) {
    return (
      <main className="w-full font-master-body bg-[#FFFDF9] pt-40 pb-32 px-6 text-center min-h-[70vh]">
        <h1 className="font-master-heading text-4xl text-[#1C1613]">This event isn’t available.</h1>
        <Link to="/events" className="mt-8 inline-block underline text-[#904528]">Back to all events</Link>
      </main>
    )
  }

  const ended = (event.endDate || event.startDate) < todayIso()
  const register = /^https?:\/\//i.test(event.registerUrl || '') ? event.registerUrl : ''
  const details = [
    ['When', dateRange(event.startDate, event.endDate)],
    ['Time', event.time],
    ['Venue', [event.venue, event.city].filter(Boolean).join(', ')],
    ['Entry', event.price],
  ].filter(([, value]) => value)

  return (
    <main className="w-full font-master-body bg-[#FFFDF9] pt-32 sm:pt-40 pb-24">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <Link to="/events" className="text-[13px] font-semibold text-[#904528] hover:underline">← All events</Link>
        <p className="mt-8 text-[12px] font-semibold uppercase tracking-[0.2em] text-[#904528]">
          {eventTypeLabel(event.type)}
          {ended ? ' · Ended' : event.status ? ` · ${event.status}` : ''}
        </p>
        <h1 className="mt-3 font-master-heading text-4xl sm:text-5xl leading-tight text-[#1C1613]">{event.title}</h1>
        {event.cover && <img src={event.cover} alt="" className="mt-8 w-full max-h-[520px] object-cover rounded-[24px]" />}

        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          <p className="lg:col-span-7 whitespace-pre-line text-[17px] leading-8 text-[#3D3531]">{event.description}</p>

          <aside className="lg:col-span-5">
            <div className="rounded-2xl border border-[#E8DDCF] bg-white p-6">
              <dl className="space-y-4">
                {details.map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8C7F76]">{label}</dt>
                    <dd className="mt-1 text-[15px] text-[#221C19]">{value}</dd>
                  </div>
                ))}
              </dl>

              {ended ? (
                <>
                  <p className="mt-6 text-[14px] text-[#6B615B]">This event has ended.</p>
                  <Link to="/events" className="mt-3 inline-flex h-12 w-full items-center justify-center rounded-full border border-[#E0D5C7] text-sm font-semibold text-[#221C19] hover:border-[#904528]">
                    See upcoming events
                  </Link>
                </>
              ) : event.bookingEnabled ? (
                <EventBookingPanel key={event.id} event={event} />
              ) : register ? (
                <a href={register} target="_blank" rel="noreferrer" className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-full bg-[#904528] text-sm font-semibold text-white hover:bg-[#7b381e]">
                  Register ↗
                </a>
              ) : (
                <Link to={ENQUIRE} className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-full bg-[#904528] text-sm font-semibold text-white hover:bg-[#7b381e]">
                  Enquire about this event
                </Link>
              )}
            </div>
          </aside>
        </div>
      </div>
    </main>
  )
}
