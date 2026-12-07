import { usePublicData } from '../../context/usePublicData.js'
import { Link, useParams } from 'react-router-dom'
import { ArtistIntro, ArtistPortfolio, ArtistMore } from '../../components/explore/artists/detail'



/**
 * Artist profile page (/artists/:slug) — intro, portfolio + achievements, works for sale, more artists.
 * Sections are keyed by artist so animations reset when another profile is opened.
 */
export default function ArtistDetailPage() {
  // Live API records; the visual markup below is unchanged.
  const { getArtistBySlug, getRelatedArtists, PAINTINGS } = usePublicData()


  const { slug } = useParams()
  const artist = getArtistBySlug(slug)

  if (!artist) {
    return (
      <main className="w-full bg-[#FFFDF9] pt-40 pb-32 px-6 text-center font-master-body">
        <p className="text-[11px] font-semibold tracking-[0.28em] uppercase text-[#904528]">Artists</p>
        <h1 className="mt-4 font-master-heading text-4xl sm:text-5xl text-[#1C1613]">
          We couldn&apos;t find this artist<span className="text-[#D48D3B]">.</span>
        </h1>
        <Link to="/artists#directory" className="mt-8 inline-flex items-center h-12 px-7 rounded-full bg-[#904528] text-white text-[13px] font-semibold hover:bg-[#7b381e] transition-colors">
          See all artists
        </Link>
      </main>
    )
  }

  const works = PAINTINGS.filter((p) => p.artist.id === artist.id)

  return (
    <main className="w-full">
      <ArtistIntro key={`i-${artist.id}`} artist={artist} />
      <ArtistPortfolio key={`p-${artist.id}`} artist={artist} />
      <ArtistMore key={`m-${artist.id}`} artist={artist} works={works} related={getRelatedArtists(artist)} />
    </main>
  )
}
