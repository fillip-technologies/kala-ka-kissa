import { usePublicData } from '../../context/usePublicData.js'
import { Link, useParams } from 'react-router-dom'
import { CraftDetail, CraftSuggestions } from '../../components/explore/crafts/detail'


/**
 * Craft product page (/crafts/:slug) — one page per craft, generated from data/crafts.js.
 * Sections are keyed by product so state (quantity, photo) resets when another craft is opened.
 */
export default function CraftDetailPage() {
  // Live API records; the visual markup below is unchanged.
  const { getCraftBySlug, getRelatedCrafts } = usePublicData()


  const { slug } = useParams()
  const product = getCraftBySlug(slug)

  if (!product) {
    return (
      <main className="w-full bg-[#FFFDF9] pt-40 pb-32 px-6 text-center font-master-body">
        <p className="text-[11px] font-semibold tracking-[0.28em] uppercase text-[#904528]">Crafts</p>
        <h1 className="mt-4 font-master-heading text-4xl sm:text-5xl text-[#1C1613]">
          This piece isn&apos;t available<span className="text-[#D48D3B]">.</span>
        </h1>
        <Link to="/crafts#products" className="mt-8 inline-flex items-center h-12 px-7 rounded-full bg-[#904528] text-white text-[13px] font-semibold hover:bg-[#7b381e] transition-colors">
          See all crafts
        </Link>
      </main>
    )
  }

  return (
    <main className="w-full">
      <CraftDetail key={`d-${product.id}`} product={product} />
      <CraftSuggestions key={`s-${product.id}`} product={product} items={getRelatedCrafts(product)} />
    </main>
  )
}
