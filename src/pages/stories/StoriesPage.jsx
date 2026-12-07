import { StoriesHero, StoriesListing } from '../../components/discover/stories'
import DataSection from '../../components/common/DataSection.jsx'

/**
 * Stories of Artists page (/stories).
 * Sections are added here in order as they are built (hero → all stories → …).
 */
export default function StoriesPage({ isHeroReady }) {
  return (
    <main className="w-full">
      <DataSection resource="stories"><StoriesHero isReady={isHeroReady} /></DataSection>
      <StoriesListing />
    </main>
  )
}
