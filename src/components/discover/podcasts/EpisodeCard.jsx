import { useSection } from '../../../context/usePublicData.js'
import { useEffect, useRef, useState } from 'react'
import { categoryLabel } from '../../../data/podcasts'
import { formatDate } from '../../../data/stories'

/**
 * Simple episode card: 16:9 thumbnail (episode no., length, play button), series · date,
 * title, short description and guest. Play loads the YouTube video in place when the
 * episode has a `youtubeId`; otherwise a "video coming soon" note shows for a moment.
 */
export default function EpisodeCard({ episode, className = '' }) {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-podcasts-episode-card')


  const [playing, setPlaying] = useState(false)
  const [soon, setSoon] = useState(false)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  const onPlay = () => {
    if (episode.youtubeId) return setPlaying(true)
    setSoon(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setSoon(false), 2200)
  }

  return (
    <article className={`group ${className}`}>
      <div className="relative aspect-video rounded-[20px] overflow-hidden bg-[#EDE7DC] shadow-[0_20px_40px_-28px_rgba(34,28,25,0.6)]">
        {playing ? (
          <iframe
            className="absolute inset-0 w-full h-full"
            src={`https://www.youtube-nocookie.com/embed/${episode.youtubeId}?autoplay=1&rel=0`}
            title={episode.title}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button type="button" onClick={onPlay} className="absolute inset-0 w-full h-full cursor-pointer" aria-label={`Play episode ${episode.number}: ${episode.title}`}>
            <img src={episode.thumbnail} alt="" loading="lazy" className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
            <span className="absolute inset-0 bg-gradient-to-t from-[#1C1613]/40 via-transparent to-transparent" />
            <span className="absolute top-3 left-3 inline-flex items-center h-7 px-3 rounded-full bg-[#FFFDF9]/95 text-[#904528] text-[10px] font-bold tracking-[0.18em] uppercase">{pageCopy('text01', "Ep. ")}{String(episode.number).padStart(2, '0')}
            </span>
            <span className="absolute bottom-3 right-3 inline-flex items-center h-7 px-3 rounded-full bg-[#1C1613]/55 backdrop-blur-sm text-white text-[11px] font-semibold">{episode.duration}</span>
            <span className="absolute inset-0 grid place-items-center">
              <span className="grid place-items-center w-14 h-14 rounded-full bg-[#FFFDF9]/95 text-[#904528] shadow-[0_12px_28px_-10px_rgba(0,0,0,0.5)] transition-transform duration-500 group-hover:scale-110">
                <svg className="ml-0.5" width="13" height="16" viewBox="0 0 8 10" fill="currentColor" aria-hidden="true">
                  <path d="M0 0l8 5-8 5z" />
                </svg>
              </span>
            </span>
            <span
              className={`absolute left-1/2 bottom-3 -translate-x-1/2 inline-flex items-center h-8 px-4 rounded-full bg-[#FFFDF9] text-[12px] font-semibold text-[#221C19] shadow-md transition-all duration-300 ${
                soon ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'
              }`}
              aria-live="polite"
            >
              {soon ? 'Video coming soon' : ''}
            </span>
          </button>
        )}
      </div>

      <p className="mt-5 font-master-body text-[10.5px] font-semibold tracking-[0.2em] uppercase text-[#904528]">
        {categoryLabel(episode.category)} <span className="text-[#ADA29A]">·</span> <span className="text-[#8C7F76]">{formatDate(episode.publishedAt)}</span>
      </p>
      <h3 className="mt-2 font-master-heading text-[1.45rem] leading-[1.15] text-[#1C1613]">{episode.title}</h3>
      <p className="mt-2 font-master-body text-[14px] leading-relaxed text-[#6B615B] line-clamp-2">{episode.description}</p>
      <p className="mt-4 flex items-center gap-2.5 font-master-body text-[13px]">
        <span className="grid place-items-center w-8 h-8 rounded-full bg-[#F4EFE6] text-[#904528]" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="3" width="6" height="11" rx="3" />
            <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
          </svg>
        </span>
        <span className="min-w-0 leading-tight">
          <span className="block font-semibold text-[#221C19] truncate">{episode.guest.name}</span>
          <span className="block text-[12px] text-[#8C7F76] truncate">{episode.guest.discipline}</span>
        </span>
      </p>
    </article>
  )
}
