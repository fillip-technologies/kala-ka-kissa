import { EventsHero, EventsListing } from '../../components/discover/events'
import DataSection from '../../components/common/DataSection.jsx'

/**
 * Exhibitions & Events page (/events).
 * Sections are added here in order as they are built (hero → all events → …).
 */
export default function EventsPage({ isHeroReady }) {
  return (
    <main className="w-full">
      <DataSection resource="events"><EventsHero isReady={isHeroReady} /></DataSection>
      <EventsListing />
    </main>
  )
}
