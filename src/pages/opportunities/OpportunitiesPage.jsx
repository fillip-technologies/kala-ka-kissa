import { OpportunitiesHero, BookArtistProcess, OpportunitiesListings } from '../../components/opportunities/artist-opportunities'

/**
 * Artist Opportunities page (/opportunities).
 * Hero → "Book an artist to learn" booking process → listings with filters.
 */
export default function OpportunitiesPage({ isHeroReady }) {
  return (
    <main className="w-full">
      <OpportunitiesHero isReady={isHeroReady} />
      <BookArtistProcess />
      <OpportunitiesListings />
    </main>
  )
}
