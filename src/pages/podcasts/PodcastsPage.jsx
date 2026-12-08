import { PodcastsHero, PodcastsListing } from '../../components/discover/podcasts'
import DataSection from '../../components/common/DataSection.jsx'

/**
 * Street Podcasts page (/podcasts).
 * Sections are added here in order as they are built (hero → episodes → …).
 */
export default function PodcastsPage({ isHeroReady }) {
  return (
    <main className="w-full">
      <DataSection resource="podcasts"><PodcastsHero isReady={isHeroReady} /></DataSection>
      <PodcastsListing />
    </main>
  )
}
