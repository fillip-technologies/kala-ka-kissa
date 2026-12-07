import { usePublicData } from '../../context/usePublicData.js'
import { Link, useParams } from 'react-router-dom'
import { PaintingDetail, PaintingStory, PaintingSuggestions } from '../../components/explore/paintings/detail'


/**
 * Painting detail page (/paintings/:slug) — product details, the artist's story, suggestions.
 * Sections are keyed by slug so their state/animations reset when a suggestion is opened.
 */
export default function PaintingDetailPage() {
  // Live API records; the visual markup below is unchanged.
  const { getPaintingBySlug, getSuggestions } = usePublicData()


  const { slug } = useParams()
  const art = getPaintingBySlug(slug)

  if (!art) {
    return (
      <main className="w-full bg-[#FFFDF9] pt-40 pb-32 px-6 text-center">
        <p className="text-[11px] font-semibold tracking-[0.28em] uppercase text-[#904528]">Paintings</p>
        <h1 className="mt-4 font-master-heading text-4xl sm:text-5xl text-[#1C1613]">
          This painting isn&apos;t available<span className="text-[#D48D3B]">.</span>
        </h1>
        <p className="mt-3 text-[15px] text-[#6B615B]">It may have been sold or moved. Have a look at the rest of the collection.</p>
        <Link
          to="/paintings#collection"
          className="mt-8 inline-flex items-center h-12 px-7 rounded-full bg-[#904528] text-white text-[13px] font-semibold hover:bg-[#7b381e] transition-colors"
        >
          See all paintings
        </Link>
      </main>
    )
  }

  return (
    <main className="w-full">
      <PaintingDetail key={`d-${art.id}`} art={art} />
      <PaintingStory key={`s-${art.id}`} art={art} />
      <PaintingSuggestions key={`g-${art.id}`} art={art} items={getSuggestions(art)} />
    </main>
  )
}
