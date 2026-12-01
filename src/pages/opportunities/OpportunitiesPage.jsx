import { OpportunitiesHero, OpportunitiesListings } from '../../components/opportunities/artist-opportunities'

/**
 * Artist Opportunities page (/opportunities).
 * Sections are added here in order as they are built (hero → listings with filters → …).
 */
export default function OpportunitiesPage({ isHeroReady }) {
  return (
    <main className="w-full">
      <OpportunitiesHero isReady={isHeroReady} />
      <OpportunitiesListings />
    </main>
  )
}
