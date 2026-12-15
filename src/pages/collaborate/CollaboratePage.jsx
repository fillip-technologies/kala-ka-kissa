import { CollaborateHero, CollaborateWays, CollaborateProcess } from '../../components/collaborate'

/**
 * Collaborate page (/collaborate) — for brands, venues, schools and media.
 * Hero → ways to collaborate → how it works + closing call to action.
 * Proposals go through Account → Submit a Request → "Brand collaboration";
 * quick questions go to the enquiry form with the "Collaboration" topic.
 */
export default function CollaboratePage({ isHeroReady }) {
  return (
    <main className="w-full">
      <CollaborateHero isReady={isHeroReady} />
      <CollaborateWays />
      <CollaborateProcess />
    </main>
  )
}
