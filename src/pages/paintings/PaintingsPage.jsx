import { PaintingsHero, PaintingsCollection, SecondhandTeaser } from '../../components/explore/paintings'

/**
 * Paintings shop page (/paintings) — original paintings from artists.
 * Hero → collection grid with filters → link to the Pre-loved Paintings page.
 */
export default function PaintingsPage({ isHeroReady }) {
  return (
    <main className="w-full">
      <PaintingsHero isReady={isHeroReady} />
      <PaintingsCollection />
      <SecondhandTeaser />
    </main>
  )
}
