import { useSection } from '../../../context/usePublicData.js'
import { Link } from 'react-router-dom'

/**
 * Simple artist card: photo, name, designation and a "View profile" link.
 * Used in the artist grid and in "More artists" on the profile page.
 */
export default function ArtistCard({ artist, className = '' }) {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-artists-artist-card')


  const url = `/artists/${artist.slug}`
  return (
    <article className={`ad-card group ${className}`}>
      <Link to={url} className="block aspect-[3/4] rounded-2xl overflow-hidden bg-[#EDE7DC]" tabIndex={-1} aria-hidden="true">
        <img
          src={artist.portrait}
          alt=""
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          style={{ objectPosition: artist.position ?? '50% 35%' }}
          draggable="false"
        />
      </Link>
      <h3 className="mt-4 font-master-heading text-xl leading-tight text-[#1C1613] truncate">
        <Link to={url} className="hover:text-[#904528] transition-colors">
          {artist.name}
        </Link>
      </h3>
      <p className="mt-1 font-master-body text-[11px] font-semibold tracking-[0.18em] uppercase text-[#904528] truncate">{artist.discipline}</p>
      <Link
        to={url}
        className="mt-3 inline-flex items-center gap-2 font-master-body text-[13px] font-semibold text-[#221C19] border-b border-[#D48D3B] pb-0.5 hover:text-[#904528] transition-colors"
      >{pageCopy('text01', "View profile")}<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </Link>
    </article>
  )
}
