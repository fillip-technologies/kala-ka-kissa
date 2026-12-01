import { EventsHero, EventsListing } from '../../components/discover/events'

/**
 * Exhibitions & Events page (/events).
 * Sections are added here in order as they are built (hero → all events → …).
 */
export default function EventsPage({ isHeroReady }) {
  return (
    <main className="w-full">
      <EventsHero isReady={isHeroReady} />
      <EventsListing />
    </main>
  )
}
