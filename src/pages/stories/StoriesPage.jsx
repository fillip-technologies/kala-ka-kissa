import { StoriesHero, StoriesListing } from '../../components/discover/stories'

/**
 * Stories of Artists page (/stories).
 * Sections are added here in order as they are built (hero → all stories → …).
 */
export default function StoriesPage({ isHeroReady }) {
  return (
    <main className="w-full">
      <StoriesHero isReady={isHeroReady} />
      <StoriesListing />
    </main>
  )
}
