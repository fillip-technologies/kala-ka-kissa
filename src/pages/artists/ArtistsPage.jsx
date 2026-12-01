import { ArtistsHero, ArtistsDirectory } from '../../components/explore/artists'

/**
 * Artist Profiles page (/artists).
 * Sections are added here in order as they are built (hero → directory → …).
 */
export default function ArtistsPage({ isHeroReady }) {
  return (
    <main className="w-full">
      <ArtistsHero isReady={isHeroReady} />
      <ArtistsDirectory />
    </main>
  )
}
