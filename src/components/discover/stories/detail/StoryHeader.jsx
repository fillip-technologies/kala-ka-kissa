import { useSection } from '../../../../context/usePublicData.js'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../../animations'
import { formatDate } from '../../../../data/stories'

const Play = ({ size = 12 }) => (
  <svg width={size} height={size * 1.25} viewBox="0 0 8 10" fill="currentColor" aria-hidden="true">
    <path d="M0 0l8 5-8 5z" />
  </svg>
)

/**
 * Story article — hero, laid out like a magazine cover.
 * Top row: back link · kind, length and issue number. A huge centred title (words rise in),
 * standfirst, then a wide cinematic photo that opens out to full width as you scroll
 * (with a slow zoom-out and parallax). Pinned to the photo: a rotating "Kala Ka Kissa story"
 * stamp, and — for films — a big play button
 * (plays `youtubeId` in place, otherwise says the film is coming soon). Facts row below.
 */
export default function StoryHeader({ story }) {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-stories-story-header')


  const sectionRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [notice, setNotice] = useState(false)
  const { artist } = story

  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.from('.sth-top', { y: -14, opacity: 0, duration: 0.7, stagger: 0.08 })
        .from('.sth-word', { yPercent: 120, rotate: 4, duration: 1.1, ease: 'power4.out', stagger: 0.07 }, 0.1)
        .from('.sth-fade', { y: 20, opacity: 0, duration: 0.8 }, 0.55)
        .from('.sth-frame', { y: 80, opacity: 0, duration: 1.3, ease: 'expo.out' }, 0.5)
        .from('.sth-stamp', { scale: 0, rotate: -120, duration: 1, ease: 'back.out(1.6)' }, 1.1)
        .from('.sth-play', { scale: 0.6, opacity: 0, duration: 0.8, ease: 'back.out(1.8)' }, 1.2)

      gsap.to('.sth-stamp-ring', { rotate: 360, duration: 24, ease: 'none', repeat: -1 })

      // Photo opens out to full width and zooms out as it scrolls up
      const mm = gsap.matchMedia()
      mm.add('(min-width: 640px)', () => {
        gsap.fromTo(
          '.sth-clip',
          { clipPath: 'inset(0% 7% 0% 7% round 36px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 28px)', ease: 'none', scrollTrigger: { trigger: '.sth-frame', start: 'top 85%', end: 'top 15%', scrub: true } }
        )
      })
      gsap.fromTo('.sth-img', { scale: 1.2, yPercent: -4 }, { scale: 1, yPercent: 4, ease: 'none', scrollTrigger: { trigger: '.sth-frame', start: 'top bottom', end: 'bottom top', scrub: true } })
    },
    { scope: sectionRef, dependencies: [story.id] }
  )

  const onPlay = () => {
    if (story.youtubeId) setPlaying(true)
    else setNotice(true)
  }

  // Title: first half plain, second half italic terracotta on its own line
  const words = story.title.split(' ')
  const cut = Math.ceil(words.length / 2)
  const lines = [words.slice(0, cut), words.slice(cut)].filter((l) => l.length)

  const facts = [
    { label: 'Art form', value: artist?.discipline },
    { label: 'From', value: artist?.location },
    { label: story.hasVideo ? 'Film' : 'Read', value: story.readTime.replace(/ (read|watch)$/, '') },
    { label: 'Published', value: formatDate(story.publishedAt) },
  ].filter((f) => f.value)

  return (
    <section ref={sectionRef} className="relative w-full overflow-hidden font-master-body bg-[#FFFDF9] pt-32 sm:pt-44 pb-16 sm:pb-24">
      {/* ============ Top row ============ */}
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 flex items-center justify-between gap-4">
        <Link to="/stories#all-stories" className="sth-top group inline-flex items-center gap-2 text-[12.5px] font-semibold text-[#6B615B] hover:text-[#904528] transition-colors">
          <span className="grid place-items-center w-8 h-8 rounded-full border border-[#221C19]/15 transition-colors group-hover:border-[#904528]">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5M11 18l-6-6 6-6" />
            </svg>
          </span>{pageCopy('text01', "All stories")}</Link>
        <p className="sth-top flex items-center gap-3 text-[10.5px] sm:text-[11px] font-semibold tracking-[0.26em] uppercase text-[#904528]">
          <span className="hidden sm:block w-10 h-px bg-[#904528]" />
          {story.kind}
          <span className="text-[#ADA29A]">·</span>
          <span className="normal-case tracking-normal italic font-master-heading font-medium text-[#6B615B] text-sm">{pageCopy('text02', "No. ")}{story.number}</span>
        </p>
      </div>

      {/* ============ Title ============ */}
      <div className="max-w-6xl mx-auto px-6 sm:px-10 mt-10 sm:mt-14 text-center">
        <h1 className="font-master-heading font-semibold tracking-[-0.025em] text-[#1C1613] leading-[0.98] text-[3.1rem] sm:text-7xl lg:text-[6.4rem] xl:text-[7.2rem]">
          {lines.map((line, li) => (
            <span key={li} className="block overflow-hidden pb-[0.1em]">
              {line.map((w, wi) => {
                const last = li === lines.length - 1
                return (
                  <span key={wi} className="sth-word inline-block mx-[0.12em]">
                    {last ? <em className="italic font-bold text-[#904528]">{w}</em> : w}
                    {last && wi === line.length - 1 && <span className="text-[#D48D3B]">.</span>}
                  </span>
                )
              })}
            </span>
          ))}
        </h1>
        <p className="sth-fade mt-7 max-w-2xl mx-auto text-[16px] sm:text-[19px] leading-relaxed text-[#4F4640]">{story.excerpt}</p>
      </div>

      {/* ============ Cinematic photo ============ */}
      <div className="sth-frame relative max-w-[1480px] mx-auto px-4 sm:px-6 mt-14 sm:mt-20">
        <div className="sth-clip relative aspect-[4/5] sm:aspect-[16/10] lg:aspect-[21/9] rounded-[28px] sm:rounded-none overflow-hidden bg-[#EDE7DC]">
          {playing ? (
            <iframe
              className="absolute inset-0 w-full h-full"
              src={`https://www.youtube-nocookie.com/embed/${story.youtubeId}?autoplay=1&rel=0`}
              title={story.title}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <>
              <img src={story.cover} alt={`${story.title} — ${artist?.name ?? ''}`} className="sth-img absolute inset-0 w-full h-full object-cover" />
              <span className="absolute inset-0 bg-gradient-to-t from-[#1C1613]/45 via-transparent to-[#1C1613]/10" />

              {story.hasVideo && (
                <button type="button" onClick={onPlay} className="group absolute inset-0 grid place-items-center cursor-pointer" aria-label={`Watch the film: ${story.title}`}>
                  <span className="sth-play flex flex-col items-center gap-4">
                    <span className="relative grid place-items-center w-20 h-20 sm:w-28 sm:h-28 rounded-full bg-[#FFFDF9]/95 text-[#904528] shadow-[0_24px_50px_-14px_rgba(0,0,0,0.6)] transition-transform duration-500 group-hover:scale-110">
                      <span className="absolute -inset-3 rounded-full border border-[#FFFDF9]/60 animate-ping [animation-duration:2.4s]" />
                      <span className="pl-1">
                        <Play size={18} />
                      </span>
                    </span>
                    <span className="px-4 h-9 inline-flex items-center rounded-full bg-[#1C1613]/45 backdrop-blur-sm text-white text-[11px] font-bold tracking-[0.2em] uppercase" aria-live="polite">
                      {notice ? 'Film coming soon' : `Watch the film · ${story.readTime.replace(' watch', '')}`}
                    </span>
                  </span>
                </button>
              )}
            </>
          )}
        </div>

        {/* Rotating issue stamp */}
        <div className="sth-stamp absolute -top-10 right-[8%] sm:-top-14 sm:right-[11%] z-10 w-24 h-24 sm:w-36 sm:h-36 rounded-full bg-[#904528] text-[#FAF1E6] grid place-items-center shadow-[0_15px_35px_-10px_rgba(144,69,40,0.6)] pointer-events-none">
          <svg className="sth-stamp-ring absolute inset-0 w-full h-full" viewBox="0 0 120 120" aria-hidden="true">
            <defs>
              <path id="sth-circle" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
            </defs>
            <text fill="currentColor" fontSize="9.5" letterSpacing="3" fontWeight="600" fontFamily="'Plus Jakarta Sans', sans-serif">
              <textPath href="#sth-circle">{pageCopy('text03', "A KALA KA KISSA STORY · NO. ")}{story.number} ·</textPath>
            </text>
          </svg>
          <span className="font-master-heading italic text-3xl sm:text-5xl">{story.number}</span>
        </div>
      </div>

      {/* ============ Facts ============ */}
      <div className="max-w-5xl mx-auto px-6 sm:px-10 mt-12 sm:mt-16">
        <dl className="sth-fade grid grid-cols-2 sm:grid-cols-4 gap-y-6 text-center">
          {facts.map((f, i) => (
            <div key={f.label} className={`px-3 ${i % 2 ? 'border-l border-[#221C19]/12' : ''} ${i === 2 ? 'sm:border-l sm:border-[#221C19]/12' : ''}`}>
              <dt className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#8C7F76]">{f.label}</dt>
              <dd className="mt-2 font-master-heading text-[1.05rem] sm:text-[1.2rem] leading-snug text-[#1C1613]">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
