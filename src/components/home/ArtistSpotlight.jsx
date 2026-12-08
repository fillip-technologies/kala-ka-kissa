import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../animations'
import { artists } from '../../data/artists'
import { stories } from '../../data/stories'
import { canvasTextureStyle } from '../../constants/canvasTexture'
import { useSection } from '../../context/useSiteContent'

const ArrowIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

const LineArrow = () => (
  <span className="flex items-center text-[#904528] transition-transform duration-300 group-hover/link:translate-x-1.5">
    <span className="w-8 h-px bg-current" />
    <svg width="8" height="10" viewBox="0 0 8 10" fill="currentColor" aria-hidden="true">
      <path d="M0 0l8 5-8 5z" />
    </svg>
  </span>
)

/**
 * Homepage Section 6 — Artist Spotlight (Req. 2.3 Stories + 2.9 Profiles)
 *
 * Interactive artist index: large serif names on the left; hovering / tapping
 * a name opens its row (quote + story) and wipes the portrait on the right.
 * Each row = one artist profile + their latest story.
 */
export default function ArtistSpotlight() {
  const t = useSection('home-artist-spotlight')
  const sectionRef = useRef(null)

  // Pair each artist with their latest story. Featured artist first.
  const entries = [...artists]
    .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
    .map((artist) => ({
      artist,
      story: stories.find((s) => s.artistId === artist.id),
    }))
    .slice(0, 3) // homepage shows 3 artists; the rest live on /stories

  const [active, setActive] = useState(0)

  useGSAP(
    () => {
      const section = sectionRef.current
      const headST = { trigger: section, start: 'top 72%' }

      gsap.from('.sp-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: headST })
      gsap.from('.sp-fade', { y: 20, opacity: 0, duration: 0.9, stagger: 0.1, delay: 0.3, scrollTrigger: headST })

      // Rows: divider draws, then content rises
      const listST = { trigger: '.sp-list', start: 'top 80%' }
      gsap.from('.sp-row-line', { scaleX: 0, duration: 1.2, stagger: 0.1, ease: 'power3.inOut', scrollTrigger: listST })
      gsap.from('.sp-row-inner', { yPercent: 60, opacity: 0, duration: 1, stagger: 0.1, delay: 0.2, ease: 'power3.out', scrollTrigger: listST })

      // Portrait frame curtain reveal
      gsap.fromTo(
        '.sp-frame',
        { clipPath: 'inset(100% 0% 0% 0% round 28px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1.4, ease: 'power4.inOut', scrollTrigger: listST }
      )

      gsap.to('.sp-stamp', { rotate: 360, duration: 22, ease: 'none', repeat: -1 })
    },
    { scope: sectionRef }
  )

  return (
    <section id="stories"
      ref={sectionRef}
      className="relative w-full text-[#221C19] py-20 sm:py-28 md:py-32 overflow-hidden"
      style={canvasTextureStyle}
    >
      <div className="relative w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        {/* ================= Header ================= */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-12 sm:mb-16">
          <div className="max-w-2xl">
            <div className="sp-fade flex items-center gap-4 mb-6 sm:mb-8">
              <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
              <span className="font-master-body text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">
                {t('text01', "Stories of Artists")}
              </span>
              <span className="hidden sm:inline font-master-heading italic text-base text-[#8C7F76]">
                — {String(entries.length).padStart(2, '0')}{t('text02', " voices")}
              </span>
            </div>

            <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[0.98] text-[3rem] sm:text-6xl md:text-[clamp(3.5rem,5vw,5.25rem)]">
              <span className="block overflow-hidden pb-[0.08em]">
                <span className="sp-line block">{t('text03', "Behind every work,")}</span>
              </span>
              <span className="block overflow-hidden pb-[0.08em] pl-[0.9em]">
                <span className="sp-line block">
                  a <span className="italic font-medium text-[#904528]">{t('text04', "life")}</span>
                  <span className="text-[#D48D3B]">.</span>
                </span>
              </span>
            </h2>
          </div>

          <div className="sp-fade flex flex-col items-start lg:items-end gap-5 lg:pb-3">
            <p className="max-w-xs lg:text-right font-master-body text-sm sm:text-[15px] leading-relaxed text-[#5C534D]">
              {t('text05', "Interviews, journeys and the quiet struggles behind the art — told by the artists themselves.")}
            </p>
            <Link
              to="/stories"
              className="group/link inline-flex items-center gap-3 font-master-body text-[11px] font-semibold tracking-[0.3em] uppercase text-[#221C19]"
            >
              {t('text06', "All stories")}
              <LineArrow />
            </Link>
          </div>
        </div>

        {/* ================= Index + Portrait ================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* ---------- Artist index ---------- */}
          <ol className="sp-list lg:col-span-7 relative">
            {entries.map(({ artist, story }, i) => {
              const isActive = i === active
              return (
                <li
                  key={artist.id}
                  className="relative"
                  onMouseEnter={() => setActive(i)}
                >
                  <span className="sp-row-line absolute inset-x-0 top-0 h-px bg-[#221C19]/15 origin-left" />
                  {/* active accent bar */}
                  <span
                    className={`absolute left-0 top-0 h-[2px] bg-[#904528] transition-all duration-700 ease-out ${
                      isActive ? 'w-full' : 'w-0'
                    }`}
                  />

                  <div className="sp-row-inner">
                    {/* Row head */}
                    <button
                      type="button"
                      onClick={() => setActive(i)}
                      onFocus={() => setActive(i)}
                      aria-expanded={isActive}
                      className="w-full flex items-center gap-4 sm:gap-6 py-6 sm:py-7 text-left cursor-pointer"
                    >
                      <span
                        className={`shrink-0 w-8 sm:w-10 font-master-heading italic text-lg sm:text-xl transition-colors duration-500 ${
                          isActive ? 'text-[#904528]' : 'text-[#221C19]/30'
                        }`}
                      >
                        {String(i + 1).padStart(2, '0')}
                      </span>

                      <span className="flex-1 min-w-0">
                        <span
                          className={`block font-master-heading leading-[1.02] tracking-[-0.015em] text-[2rem] sm:text-5xl lg:text-[3.4rem] transition-all duration-500 ${
                            isActive
                              ? 'text-[#1C1613] italic translate-x-1 sm:translate-x-2'
                              : 'text-[#1C1613]/35 hover:text-[#1C1613]/60'
                          }`}
                        >
                          {artist.name}
                        </span>
                        <span
                          className={`mt-2 block font-master-body text-[10px] sm:text-[11px] font-semibold tracking-[0.22em] uppercase transition-colors duration-500 ${
                            isActive ? 'text-[#904528]' : 'text-[#221C19]/35'
                          }`}
                        >
                          {artist.discipline}
                          <span className="hidden sm:inline"> · {artist.location}</span>
                        </span>
                      </span>

                      {artist.featured && (
                        <span className="hidden sm:inline-flex shrink-0 items-center px-3 py-1 rounded-full bg-[#904528] text-white font-master-body text-[9px] font-bold tracking-[0.2em] uppercase">
                          {t('text07', "Artist of the month")}
                        </span>
                      )}

                      <span
                        className={`shrink-0 grid place-items-center w-11 h-11 sm:w-12 sm:h-12 rounded-full border transition-all duration-500 ${
                          isActive
                            ? 'bg-[#904528] border-[#904528] text-white -rotate-45'
                            : 'border-[#221C19]/20 text-[#221C19]/50'
                        }`}
                      >
                        <ArrowIcon size={16} />
                      </span>
                    </button>

                    {/* Expandable body */}
                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isActive ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="pb-8 sm:pb-9 pl-12 sm:pl-16">
                          {/* Mobile image */}
                          <div className="lg:hidden relative aspect-[16/11] mb-6 rounded-[20px] overflow-hidden bg-[#E4DCCF]">
                            <img src={artist.portrait} alt={artist.name} loading="lazy" className="w-full h-full object-cover" />
                          </div>

                          <p className="max-w-xl font-master-heading italic text-xl sm:text-2xl leading-snug text-[#3A302B]">
                            &ldquo;{artist.quote}&rdquo;
                          </p>

                          <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-8">
                            {story && (
                              <Link
                                to={`/stories/${story.slug}`}
                                className="group/story flex items-center gap-4 pr-5 py-2 pl-2 rounded-full bg-[#FFFDF9] border border-[#E8E1D5] shadow-[0_10px_24px_-16px_rgba(34,28,25,0.4)] hover:border-[#904528]/40 transition-colors w-fit"
                              >
                                <span className="relative shrink-0 w-12 h-12 rounded-full overflow-hidden">
                                  <img src={story.cover} alt="" className="w-full h-full object-cover" />
                                  {story.hasVideo && (
                                    <span className="absolute inset-0 grid place-items-center bg-black/35 text-white">
                                      <svg width="9" height="11" viewBox="0 0 8 10" fill="currentColor" aria-hidden="true">
                                        <path d="M0 0l8 5-8 5z" />
                                      </svg>
                                    </span>
                                  )}
                                </span>
                                <span className="min-w-0">
                                  <span className="block font-master-body text-[10px] font-semibold tracking-[0.2em] uppercase text-[#904528]">
                                    {story.kind} · {story.readTime}
                                  </span>
                                  <span className="block font-master-heading text-lg leading-tight text-[#1C1613] group-hover/story:text-[#904528] transition-colors">
                                    {story.title}
                                  </span>
                                </span>
                              </Link>
                            )}

                            <Link
                              to={`/artists/${artist.slug}`}
                              className="group/link inline-flex items-center gap-3 font-master-body text-[11px] font-semibold tracking-[0.3em] uppercase text-[#221C19]"
                            >
                              {t('text08', "View profile")}
                              <LineArrow />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
            <span className="sp-row-line block h-px bg-[#221C19]/15 origin-left" />
          </ol>

          {/* ---------- Sticky portrait (desktop) ---------- */}
          <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-28">
            <div className="relative">
              <div className="sp-frame relative aspect-[4/5] rounded-[28px] overflow-hidden bg-[#1E1612] shadow-[0_40px_80px_-30px_rgba(34,28,25,0.6)]">
                {entries.map(({ artist }, i) => {
                  const isActive = i === active
                  return (
                    <div
                      key={artist.id}
                      aria-hidden={!isActive}
                      className="absolute inset-0 transition-[clip-path] duration-[900ms] ease-[cubic-bezier(0.77,0,0.18,1)]"
                      style={{
                        clipPath: isActive ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)',
                        zIndex: isActive ? 2 : 1,
                      }}
                    >
                      <img
                        src={artist.portrait}
                        alt={artist.name}
                        loading="lazy"
                        className={`w-full h-full object-cover transition-transform duration-[1400ms] ease-out ${
                          isActive ? 'scale-100' : 'scale-125'
                        }`}
                      />
                    </div>
                  )
                })}

                <div className="absolute inset-0 z-[3] bg-gradient-to-t from-black/70 via-black/5 to-transparent pointer-events-none" />

                {/* Caption */}
                <div className="absolute z-[4] left-7 right-7 bottom-7 text-white">
                  <p className="font-master-body text-[10px] font-semibold tracking-[0.3em] uppercase text-[#F0C38C]">
                    {entries[active].artist.location}
                  </p>
                  <p className="mt-1 font-master-heading italic text-4xl leading-tight text-white [text-shadow:0_2px_16px_rgba(0,0,0,0.5)]">
                    {entries[active].artist.name}
                  </p>
                </div>

                {/* Counter */}
                <div className="absolute z-[4] top-6 left-7 font-master-body text-[11px] font-semibold tracking-[0.25em] text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.6)]">
                  {String(active + 1).padStart(2, '0')}
                  <span className="text-white/45"> / {String(entries.length).padStart(2, '0')}</span>
                </div>
              </div>

              {/* Rotating stamp — only for Artist of the Month */}
              <div
                className={`absolute -top-9 -right-7 z-10 w-32 h-32 rounded-full bg-[#904528] text-[#FAF1E6] grid place-items-center shadow-[0_15px_35px_-10px_rgba(144,69,40,0.6)] transition-all duration-500 ${
                  entries[active].artist.featured ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
                }`}
              >
                <svg className="sp-stamp absolute inset-0 w-full h-full" viewBox="0 0 120 120" aria-hidden="true">
                  <defs>
                    <path id="sp-circle" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
                  </defs>
                  <text fill="currentColor" fontSize="9.5" letterSpacing="3.2" fontWeight="600" fontFamily="'Plus Jakarta Sans', sans-serif">
                    <textPath href="#sp-circle">{t('text09', "ARTIST OF THE MONTH · KALA KA KISSA ·")}</textPath>
                  </text>
                </svg>
                <span className="font-master-heading italic text-3xl">
                  {entries.find((e) => e.artist.featured)?.artist.spotlight?.month ?? 'Nov'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>    </section>
  )
}
