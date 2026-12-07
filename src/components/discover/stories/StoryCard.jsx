import { useSection } from '../../../context/usePublicData.js'
import { Link } from 'react-router-dom'
import { formatDate } from '../../../data/stories'

/**
 * Simple story card: cover, kind · length, title, short excerpt, artist + date.
 * Video stories get a small play badge on the cover.
 */
export default function StoryCard({ story, className = '' }) {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-stories-story-card')


  const url = `/stories/${story.slug}`
  return (
    <article className={`sl-card group ${className}`}>
      <Link to={url} className="relative block aspect-[4/3] sm:aspect-[4/5] rounded-[20px] overflow-hidden bg-[#EDE7DC]" tabIndex={-1} aria-hidden="true">
        <img
          src={story.cover}
          alt=""
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          draggable="false"
        />
        {story.hasVideo && (
          <span className="absolute top-4 left-4 inline-flex items-center gap-2 h-8 pl-1 pr-3 rounded-full bg-[#FFFDF9]/95 text-[#221C19] font-master-body text-[10px] font-bold tracking-[0.18em] uppercase">
            <span className="grid place-items-center w-6 h-6 rounded-full bg-[#904528] text-white">
              <svg width="7" height="9" viewBox="0 0 8 10" fill="currentColor" aria-hidden="true">
                <path d="M0 0l8 5-8 5z" />
              </svg>
            </span>{pageCopy('text01', "Film")}</span>
        )}
      </Link>

      <p className="mt-5 font-master-body text-[10.5px] font-semibold tracking-[0.2em] uppercase text-[#904528]">
        {story.kind} <span className="text-[#ADA29A]">·</span> {story.readTime}
      </p>
      <h3 className="mt-2 font-master-heading text-[1.5rem] leading-[1.15] text-[#1C1613]">
        <Link to={url} className="hover:text-[#904528] transition-colors">
          {story.title}
        </Link>
      </h3>
      <p className="mt-2 font-master-body text-[14px] leading-relaxed text-[#6B615B] line-clamp-2">{story.excerpt}</p>

      {story.artist && (
        <div className="mt-4 flex items-center gap-3">
          <Link to={`/artists/${story.artist.slug}`} className="shrink-0 w-9 h-9 rounded-full overflow-hidden bg-[#EDE7DC]" tabIndex={-1} aria-hidden="true">
            <img src={story.artist.portrait} alt="" loading="lazy" className="w-full h-full object-cover" />
          </Link>
          <p className="min-w-0 font-master-body text-[13px] leading-tight">
            <Link to={`/artists/${story.artist.slug}`} className="block font-semibold text-[#221C19] hover:text-[#904528] transition-colors truncate">
              {story.artist.name}
            </Link>
            <span className="block mt-0.5 text-[12px] text-[#8C7F76]">{formatDate(story.publishedAt)}</span>
          </p>
        </div>
      )}
    </article>
  )
}
