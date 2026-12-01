import { PaintingsHero, PaintingsCollection } from '../../components/explore/paintings'

/**
 * Paintings shop page (/paintings).
 * Sections are added here in order as they are built (hero → collection grid with filters → …).
 */
export default function PaintingsPage({ isHeroReady }) {
  return (
    <main className="w-full">
      <PaintingsHero isReady={isHeroReady} />
      <PaintingsCollection />
    </main>
  )
}
