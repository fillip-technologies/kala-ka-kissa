import { CraftsHero, CraftsProducts, CraftsEdits } from '../../components/explore/crafts'

/**
 * Shop Crafts page (/crafts) — handmade crafts only (paintings live on /paintings).
 * Sections are added here in order as they are built (hero → categories → products → …).
 */
export default function CraftsPage({ isHeroReady }) {
  return (
    <main className="w-full">
      <CraftsHero isReady={isHeroReady} />
      <CraftsProducts />
      <CraftsEdits />
    </main>
  )
}
