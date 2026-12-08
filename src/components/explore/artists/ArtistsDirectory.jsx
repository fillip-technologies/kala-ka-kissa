import { useSection } from '../../../context/usePublicData.js'
import { usePublicData } from '../../../context/usePublicData.js'
import { useMemo, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../animations'
import { canvasTextureStyle } from '../../../constants/canvasTexture'

import ArtistCard from './ArtistCard'

const ALL = 'All'

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
)

/**
 * Artist Profiles page — artist grid (#directory).
 * Simple cards (photo, name, designation, View profile), 4 per row on desktop.
 * Filters: art-form tabs and a search line.
 */
export default function ArtistsDirectory() {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-artists-artists-directory')


  // Live API records; the visual markup below is unchanged.
  const { ART_FORMS, ARTIST_DIRECTORY } = usePublicData()


  const sectionRef = useRef(null)
  const [query, setQuery] = useState('')
  const [form, setForm] = useState(ALL)

  const counts = useMemo(() => {
    const c = { [ALL]: ARTIST_DIRECTORY.length }
    ART_FORMS.forEach((f) => (c[f] = ARTIST_DIRECTORY.filter((a) => a.artForm === f).length))
    return c
  }, [ARTIST_DIRECTORY, ART_FORMS])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ARTIST_DIRECTORY.filter((a) => {
      if (form !== ALL && a.artForm !== form) return false
      if (!q) return true
      return [a.name, a.discipline, a.location].some((f) => f.toLowerCase().includes(q))
    })
  }, [query, ARTIST_DIRECTORY, form])

  useGSAP(
    () => {
      const st = { trigger: sectionRef.current, start: 'top 75%' }
      gsap.from('.ad-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.ad-fade', { y: 22, opacity: 0, duration: 0.8, stagger: 0.08, delay: 0.2, ease: 'power3.out', scrollTrigger: st })
    },
    { scope: sectionRef }
  )

  const resultKey = results.map((r) => r.id).join(',')
  useGSAP(
    () => {
      gsap.fromTo('.ad-card', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.05, overwrite: true })
    },
    { scope: sectionRef, dependencies: [resultKey] }
  )

  return (
    <section ref={sectionRef} id="directory" className="relative w-full font-master-body py-20 sm:py-28 scroll-mt-24" style={canvasTextureStyle}>
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        {/* ============ Header ============ */}
        <div className="ad-fade flex items-center gap-4 mb-6">
          <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
          <span className="text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">{pageCopy('text01', "Our artists")}<span className="ml-2 normal-case tracking-normal italic font-master-heading font-medium text-[#6B615B] text-sm">— {ARTIST_DIRECTORY.length}{pageCopy('text02', " makers")}</span>
          </span>
        </div>
        <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[0.98] text-[2.6rem] sm:text-6xl lg:text-[4.2rem]">
          <span className="block overflow-hidden pb-[0.08em]">
            <span className="ad-line block">{pageCopy('text03', "Meet the")}</span>
          </span>
          <span className="block overflow-hidden pb-[0.08em] pl-[0.6em]">
            <span className="ad-line block">
              <span className="italic font-medium text-[#904528]">{pageCopy('text04', "makers")}</span>
              <span className="text-[#D48D3B]">.</span>
            </span>
          </span>
        </h2>

        {/* ============ Filters ============ */}
        <div className="ad-fade mt-10 sm:mt-12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <ul className="flex gap-2 overflow-x-auto -mx-6 px-6 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Art forms">
            {[ALL, ...ART_FORMS].map((f) => {
              const active = form === f
              return (
                <li key={f} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setForm(f)}
                    aria-pressed={active}
                    className={`h-10 px-4 rounded-full border text-[13.5px] font-medium transition-colors cursor-pointer ${
                      active ? 'bg-[#221C19] border-[#221C19] text-white' : 'bg-[#FFFDF9]/70 border-[#E3D7C6] text-[#4F4640] hover:border-[#904528]/60'
                    }`}
                  >
                    {f} <span className={`ml-0.5 text-[11px] ${active ? 'text-white/60' : 'text-[#ADA29A]'}`}>{counts[f]}</span>
                  </button>
                </li>
              )
            })}
          </ul>
          <label className="relative sm:w-64">
            <span className="sr-only">{pageCopy('text05', "Search artists")}</span>
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8C7F76]">
              <SearchIcon />
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search artists"
              className="w-full h-10 pl-11 pr-4 rounded-full bg-[#FFFDF9] border border-[#E3D7C6] text-[14px] text-[#221C19] placeholder:text-[#ADA29A] outline-none focus:border-[#904528]/50 focus:ring-4 focus:ring-[#904528]/10 transition"
            />
          </label>
        </div>

        {/* ============ Grid ============ */}
        {results.length ? (
          <ul className="mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-5 sm:gap-x-7 gap-y-10">
            {results.map((a) => (
              <li key={a.id}>
                <ArtistCard artist={a} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="py-20 text-center">
            <h3 className="font-master-heading text-3xl text-[#1C1613]">{pageCopy('text06', "No artists found")}<span className="text-[#D48D3B]">.</span>
            </h3>
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setForm(ALL)
              }}
              className="mt-5 text-[13px] font-semibold text-[#904528] underline underline-offset-4 cursor-pointer"
            >{pageCopy('text07', "Show all artists")}</button>
          </div>
        )}
      </div>
    </section>
  )
}
