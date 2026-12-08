import { usePublicData } from '../../context/usePublicData.js'
import { Link, useParams } from 'react-router-dom'
import { StoryHeader, StoryArticle, StoryArtistBand, StoryMore } from '../../components/discover/stories/detail'


/**
 * Story article page (/stories/:slug) — header + cover/film, article body, meet the artist, next story + more stories.
 * Sections are keyed by story so animations reset when another story is opened.
 */
export default function StoryDetailPage() {
  // Live API records; the visual markup below is unchanged.
  const { getStoryBySlug, getRelatedStories, getNextStory } = usePublicData()


  const { slug } = useParams()
  const story = getStoryBySlug(slug)

  if (!story) {
    return (
      <main className="w-full bg-[#FFFDF9] pt-40 pb-32 px-6 text-center font-master-body">
        <p className="text-[11px] font-semibold tracking-[0.28em] uppercase text-[#904528]">Stories</p>
        <h1 className="mt-4 font-master-heading text-4xl sm:text-5xl text-[#1C1613]">
          We couldn&apos;t find this story<span className="text-[#D48D3B]">.</span>
        </h1>
        <Link to="/stories#all-stories" className="mt-8 inline-flex items-center h-12 px-7 rounded-full bg-[#904528] text-white text-[13px] font-semibold hover:bg-[#7b381e] transition-colors">
          See all stories
        </Link>
      </main>
    )
  }

  const next = getNextStory(story)

  return (
    <main className="w-full">
      <StoryHeader key={`h-${story.id}`} story={story} />
      <StoryArticle key={`a-${story.id}`} story={story} />
      <StoryArtistBand key={`b-${story.id}`} story={story} />
      {next && <StoryMore key={`m-${story.id}`} next={next} related={getRelatedStories(story, 3, [next.id])} />}
    </main>
  )
}
