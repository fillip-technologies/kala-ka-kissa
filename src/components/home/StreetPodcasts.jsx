import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../animations'
import { podcasts, PODCAST_CATEGORIES, categoryLabel } from '../../data/podcasts'
import { formatDate } from '../../data/stories'
import { useSection } from '../../context/useSiteContent'

const PlayIcon = ({ size = 14 }) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 8 10" fill="currentColor" aria-hidden="true">
    <path d="M0 0l8 5-8 5z" />
  </svg>
)

const epNo = (n) => `EP ${String(n).padStart(2, '0')}`

/**
 * Homepage Section 7 — Street Podcasts (Req. 2.6)
 * Light section in the site theme: featured episode player (YouTube loads on
 * click) + "Up next" list, filterable by category.
 */
export default function StreetPodcasts() {
  const t = useSection('home-street-podcasts')
  const sectionRef = useRef(null)
  const [category, setCategory] = useState('all')
  const [activeId, setActiveId] = useState(podcasts[0].id)
  const [playing, setPlaying] = useState(false)

  const filtered = useMemo(
    () => (category === 'all' ? podcasts : podcasts.filter((p) => p.category === category)),
    [category]
  )
  const active = filtered.find((p) => p.id === activeId) ?? filtered[0]
  const upNext = filtered.filter((p) => p.id !== active.id).slice(0, 4)

  const selectEpisode = (id) => {
    setActiveId(id)
    setPlaying(false)
  }
  const selectCategory = (key) => {
    setCategory(key)
    const first = key === 'all' ? podcasts[0] : podcasts.find((p) => p.category === key)
    if (first) selectEpisode(first.id)
  }

  // ---- Scroll reveal ----
  useGSAP(
    () => {
      const st = { trigger: sectionRef.current, start: 'top 72%' }
      gsap.from('.pc-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.pc-fade', { y: 20, opacity: 0, duration: 0.9, stagger: 0.1, delay: 0.3, scrollTrigger: st })

      const bodyST = { trigger: '.pc-body', start: 'top 80%' }
      gsap.fromTo(
        '.pc-player',
        { clipPath: 'inset(12% 12% 12% 12% round 28px)', opacity: 0 },
        { clipPath: 'inset(0% 0% 0% 0% round 28px)', opacity: 1, duration: 1.4, ease: 'power4.out', scrollTrigger: bodyST }
      )
      gsap.from('.pc-list-wrap', { x: 60, opacity: 0, duration: 1.1, delay: 0.3, ease: 'power3.out', scrollTrigger: bodyST })

      // Equaliser bars
      gsap.utils.toArray('.pc-bar').forEach((bar, i) => {
        gsap.to(bar, {
          scaleY: () => gsap.utils.random(0.25, 1),
          duration: () => gsap.utils.random(0.35, 0.7),
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
          repeatRefresh: true,
          delay: i * 0.08,
        })
      })
    },
    { scope: sectionRef }
  )

  // ---- Episode change: media settles in, list re-staggers ----
  useGSAP(
    () => {
      gsap.fromTo('.pc-media', { scale: 1.08, opacity: 0.4 }, { scale: 1, opacity: 1, duration: 0.9, ease: 'power3.out' })
      gsap.fromTo('.pc-meta > *', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.06, ease: 'power2.out' })
      gsap.fromTo('.pc-item', { x: 24, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, stagger: 0.06, ease: 'power2.out' })
    },
    { scope: sectionRef, dependencies: [active.id] }
  )

  return (
    <section id="podcasts"
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-[#FFFDF9] text-[#221C19] py-20 sm:py-28 md:py-32"
    >
      {/* Decorative oversized word (same treatment as the Bazaar) */}
      <span
        aria-hidden="true"
        className="pointer-events-none select-none absolute -top-6 sm:-top-10 right-[-2vw] font-master-heading italic text-[22vw] md:text-[16vw] leading-none text-[#904528]/[0.04]"
      >
        {t('text01', "On air")}
      </span>

      <div className="relative w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        {/* ================= Header ================= */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-10 sm:mb-14">
          <div className="max-w-2xl">
            <div className="pc-fade flex items-center gap-4 mb-6 sm:mb-8">
              <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
              <span className="font-master-body text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">
                {t('text02', "Street Podcasts")}
              </span>
              {/* Equaliser */}
              <span className="flex items-end gap-[3px] h-4" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((i) => (
                  <span key={i} className="pc-bar block w-[3px] h-full rounded-full bg-[#D48D3B] origin-bottom" />
                ))}
              </span>
            </div>

            <h2 className="font-master-heading font-normal tracking-[-0.02em] leading-[0.98] text-[3rem] sm:text-6xl md:text-[clamp(3.5rem,5vw,5.25rem)] text-[#1C1613]">
              <span className="block overflow-hidden pb-[0.08em]">
                <span className="pc-line block">{t('text03', "Stories, straight")}</span>
              </span>
              <span className="block overflow-hidden pb-[0.08em] pl-[0.9em]">
                <span className="pc-line block">
                  {t('text04', "from the ")}<span className="italic font-medium text-[#904528]">{t('text05', "street")}</span>
                  <span className="text-[#D48D3B]">.</span>
                </span>
              </span>
            </h2>
          </div>

          <div className="pc-fade flex flex-col items-start lg:items-end gap-5 lg:pb-3">
            <p className="max-w-xs lg:text-right font-master-body text-sm sm:text-[15px] leading-relaxed text-[#6B615B]">
              {t('text06', "Unscripted conversations with artists — on stages, in studios and on the pavement.")}
            </p>
            <Link
              to="/podcasts"
              className="group/link inline-flex items-center gap-3 font-master-body text-[11px] font-semibold tracking-[0.3em] uppercase text-[#221C19]"
            >
              {t('text07', "All episodes")}
              <span className="flex items-center text-[#904528] transition-transform duration-300 group-hover/link:translate-x-1.5">
                <span className="w-8 h-px bg-current" />
                <PlayIcon size={8} />
              </span>
            </Link>
          </div>
        </div>

        {/* ================= Category tabs (same style as Bazaar) ================= */}
        <div className="pc-fade -mx-6 px-6 sm:mx-0 sm:px-0 mb-8 sm:mb-10 overflow-x-auto no-scrollbar" style={{ scrollbarWidth: 'none' }}>
          <div role="tablist" aria-label="Podcast categories" className="flex w-max items-center gap-1 p-1.5 rounded-full bg-[#F3EEE5] border border-[#E8E5DD]">
            {PODCAST_CATEGORIES.map((c) => {
              const isActive = c.key === category
              return (
                <button
                  key={c.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => selectCategory(c.key)}
                  className={`h-10 px-4 sm:px-5 rounded-full font-master-body text-xs sm:text-[13px] font-semibold tracking-wide transition-all duration-300 cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#221C19] text-white shadow-[0_6px_16px_-6px_rgba(34,28,25,0.5)]'
                      : 'text-[#6B615B] hover:text-[#221C19]'
                  }`}
                >
                  {c.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* ================= Player + Up next ================= */}
        <div className="pc-body grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* ---------- Featured player ---------- */}
          <div className="lg:col-span-8">
            <div className="pc-player relative aspect-video rounded-[22px] sm:rounded-[28px] overflow-hidden bg-[#1E1612] shadow-[0_30px_60px_-28px_rgba(34,28,25,0.55)]">
              {playing && active.youtubeId ? (
                <iframe
                  className="absolute inset-0 w-full h-full"
                  src={`https://www.youtube-nocookie.com/embed/${active.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
                  title={active.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <>
                  <img src={active.thumbnail} alt={active.title} className="pc-media absolute inset-0 w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/25" />

                  {/* Top meta */}
                  <div className="absolute top-4 left-4 right-4 sm:top-6 sm:left-6 sm:right-6 flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/90 font-master-body text-[10px] sm:text-[11px] font-semibold tracking-[0.2em] uppercase text-[#221C19]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#904528] animate-pulse" />
                      {epNo(active.number)}
                    </span>
                    <span className="px-3 py-1.5 rounded-full bg-white/90 font-master-body text-[10px] sm:text-[11px] font-semibold tracking-[0.16em] uppercase text-[#221C19]">
                      {active.duration}
                    </span>
                  </div>

                  {/* Play button */}
                  {active.youtubeId ? (
                    <button
                      type="button"
                      onClick={() => setPlaying(true)}
                      aria-label={`Play ${active.title}`}
                      className="group/play absolute inset-0 grid place-items-center cursor-pointer"
                    >
                      <PlayButtonVisual />
                    </button>
                  ) : (
                    <Link to="/podcasts" aria-label={`Watch ${active.title}`} className="group/play absolute inset-0 grid place-items-center">
                      <PlayButtonVisual />
                    </Link>
                  )}

                  {/* Bottom title (desktop/tablet) */}
                  <div className="hidden sm:block pointer-events-none absolute left-8 right-8 bottom-7">
                    <p className="font-master-body text-[11px] font-semibold tracking-[0.26em] uppercase text-[#F0C38C]">
                      {categoryLabel(active.category)}
                    </p>
                    <h3 className="mt-1.5 font-master-heading italic text-4xl lg:text-[2.75rem] leading-tight text-white">
                      {active.title}
                    </h3>
                  </div>
                </>
              )}
            </div>

            {/* Below player */}
            <div className="pc-meta mt-6 sm:mt-8 grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-5 sm:gap-10 items-start">
              {/* Title below player on phones (overlay is too cramped there) */}
              <div className="sm:hidden">
                <p className="font-master-body text-[10px] font-semibold tracking-[0.26em] uppercase text-[#904528]">
                  {categoryLabel(active.category)}
                </p>
                <h3 className="mt-1.5 font-master-heading italic text-[1.75rem] leading-tight text-[#1C1613]">
                  {active.title}
                </h3>
              </div>
              <p className="max-w-2xl font-master-body text-sm sm:text-base leading-relaxed text-[#5C534D]">
                {active.description}
              </p>
              <div className="flex items-center gap-3 sm:justify-end">
                <span className="grid place-items-center w-11 h-11 rounded-full bg-[#904528] font-master-heading italic text-lg text-white">
                  {active.guest.name.charAt(0)}
                </span>
                <span>
                  <span className="block font-master-body text-sm font-semibold text-[#221C19]">{active.guest.name}</span>
                  <span className="block font-master-body text-xs text-[#8C7F76]">{active.guest.discipline}</span>
                </span>
              </div>
            </div>
          </div>

          {/* ---------- Up next ---------- */}
          <div className="pc-list-wrap lg:col-span-4 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-master-heading text-2xl text-[#1C1613]">
                {t('text08', "Up ")}<span className="italic text-[#904528]">{t('text09', "next")}</span>
              </h3>
              <span className="font-master-body text-[11px] font-semibold tracking-[0.2em] uppercase text-[#9E948D]">
                {filtered.length}{t('text10', " episode")}{filtered.length === 1 ? '' : 's'}
              </span>
            </div>

            {upNext.length > 0 ? (
              <ul className="flex flex-col divide-y divide-[#221C19]/10 border-y border-[#221C19]/10">
                {upNext.map((ep) => (
                  <li key={ep.id} className="pc-item">
                    <button
                      type="button"
                      onClick={() => selectEpisode(ep.id)}
                      className="group w-full flex items-center gap-4 py-4 text-left cursor-pointer"
                    >
                      <span className="relative shrink-0 w-32 sm:w-36 aspect-video rounded-xl overflow-hidden bg-[#E4DCCF]">
                        <img
                          src={ep.thumbnail}
                          alt=""
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        <span className="absolute inset-0 grid place-items-center bg-black/15">
                          <span className="grid place-items-center w-8 h-8 rounded-full bg-white/90 text-[#221C19] transition-all duration-300 group-hover:bg-[#904528] group-hover:text-white">
                            <PlayIcon size={8} />
                          </span>
                        </span>
                        <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/70 font-master-body text-[9px] font-semibold text-white">
                          {ep.duration}
                        </span>
                      </span>

                      <span className="min-w-0">
                        <span className="block font-master-body text-[10px] font-semibold tracking-[0.2em] uppercase text-[#904528]">
                          {epNo(ep.number)} · {categoryLabel(ep.category)}
                        </span>
                        <span className="mt-1 block font-master-heading text-lg leading-snug text-[#1C1613] transition-colors duration-300 group-hover:text-[#904528] line-clamp-2">
                          {ep.title}
                        </span>
                        <span className="mt-1 block font-master-body text-xs text-[#8C7F76]">
                          {ep.guest.name} · {formatDate(ep.publishedAt)}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-8 border-y border-[#221C19]/10 font-master-body text-sm text-[#8C7F76]">
                {t('text11', "More episodes in this category are on their way.")}
              </p>
            )}

            {/* Subscribe */}
            <div className="mt-6 lg:mt-auto lg:pt-8">
              <a
                href={t('subscribeUrl', 'https://www.youtube.com/@kalakakissa')}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-4 p-4 pl-5 rounded-2xl bg-[#F7F2EA] border border-[#E8E1D5] hover:border-[#904528]/40 transition-colors"
              >
                <span>
                  <span className="block font-master-body text-[10px] font-semibold tracking-[0.24em] uppercase text-[#9E948D]">
                    {t('text12', "New episode every fortnight")}
                  </span>
                  <span className="mt-0.5 block font-master-heading text-lg text-[#1C1613]">{t('text13', "Subscribe on YouTube")}</span>
                </span>
                <span className="shrink-0 grid place-items-center w-11 h-11 rounded-full bg-[#904528] text-white transition-transform duration-300 group-hover:scale-110">
                  <PlayIcon size={10} />
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function PlayButtonVisual() {
  return (
    <span className="relative grid place-items-center">
      <span className="absolute w-20 h-20 sm:w-28 sm:h-28 rounded-full bg-white/30 animate-ping [animation-duration:2.4s]" />
      <span className="relative grid place-items-center w-16 h-16 sm:w-24 sm:h-24 rounded-full bg-[#904528] text-white shadow-[0_15px_40px_-10px_rgba(144,69,40,0.8)] transition-transform duration-500 group-hover/play:scale-110">
        <span className="ml-1">
          <PlayIcon size={22} />
        </span>
      </span>
    </span>
  )
}
