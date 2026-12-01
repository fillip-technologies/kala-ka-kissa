import { PodcastsHero, PodcastsListing } from '../../components/discover/podcasts'

/**
 * Street Podcasts page (/podcasts).
 * Sections are added here in order as they are built (hero → episodes → …).
 */
export default function PodcastsPage({ isHeroReady }) {
  return (
    <main className="w-full">
      <PodcastsHero isReady={isHeroReady} />
      <PodcastsListing />
    </main>
  )
}
