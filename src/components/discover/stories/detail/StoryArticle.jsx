import { useSection } from '../../../../context/usePublicData.js'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../../animations'

const START_ID = 'story-start'

const Arrow = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

/** One block of the article body. `n` = chapter number for headings. */
function Block({ block, first, n }) {
  switch (block.type) {
    case 'h':
      return (
        <h2 id={block.id} className="sa-reveal scroll-mt-32 mt-16 mb-6 flex items-baseline gap-4 font-master-heading text-[2rem] sm:text-[2.5rem] leading-tight text-[#1C1613]">
          <span className="font-master-heading italic text-[1.1rem] sm:text-xl text-[#904528]">{String(n).padStart(2, '0')}</span>
          {block.text}
        </h2>
      )
    case 'quote':
      return (
        <figure className="sa-reveal relative my-16 sm:my-20 sm:-mx-10 lg:-mx-16 py-10 sm:py-12 px-6 sm:px-12 text-center border-y border-[#221C19]/12">
          <span className="absolute left-1/2 -translate-x-1/2 -top-[0.55em] px-4 bg-[#FFFDF9] font-master-heading text-[5rem] leading-none text-[#D48D3B]" aria-hidden="true">
            &ldquo;
          </span>
          <blockquote className="font-master-heading italic text-[1.7rem] sm:text-[2.4rem] leading-[1.25] text-[#2B231F]">{block.text}</blockquote>
          {block.by && <figcaption className="mt-6 text-[11px] font-semibold tracking-[0.26em] uppercase text-[#904528]">— {block.by}</figcaption>}
        </figure>
      )
    case 'image':
      return (
        <figure className="sa-reveal my-14 sm:-mx-10 lg:-mx-16">
          <div className="sa-frame relative aspect-[3/2] rounded-[24px] overflow-hidden bg-[#EDE7DC]">
            <img src={block.src} alt={block.caption ?? ''} loading="lazy" className="sa-par absolute inset-x-0 -top-[10%] w-full h-[120%] object-cover" />
          </div>
          {block.caption && (
            <figcaption className="mt-3 flex items-center gap-3 text-[12.5px] text-[#8C7F76]">
              <span className="w-6 h-px bg-[#904528]" />
              {block.caption}
            </figcaption>
          )}
        </figure>
      )
    case 'gallery':
      return (
        <div className="sa-reveal my-14 sm:-mx-10 lg:-mx-16 grid grid-cols-3 gap-3 sm:gap-5 items-start">
          {block.images.map((img, i) => (
            <figure key={i} className={i === 1 ? 'mt-10 sm:mt-16' : ''}>
              <div className="group aspect-[3/4] rounded-[18px] overflow-hidden bg-[#EDE7DC]">
                <img
                  src={img.src}
                  alt={img.caption ?? ''}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  style={{ objectPosition: ['50% 40%', '30% 60%', '70% 50%'][i % 3] }}
                />
              </div>
              {img.caption && (
                <figcaption className="mt-2.5 text-[11.5px] sm:text-[12.5px] leading-snug text-[#8C7F76]">
                  <span className="font-master-heading italic text-[#904528] mr-1.5">{['i', 'ii', 'iii'][i]}.</span>
                  {img.caption}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      )
    default:
      return (
        <p
          className={`sa-reveal mb-7 text-[17px] sm:text-[18.5px] leading-[1.85] text-[#3F3732] ${
            first ? 'text-[19px] sm:text-[21px] text-[#2B231F] first-letter:float-left first-letter:font-master-heading first-letter:text-[5rem] first-letter:leading-[0.8] first-letter:mr-3 first-letter:mt-2 first-letter:text-[#904528]' : ''
          }`}
        >
          {block.text}
        </p>
      )
  }
}

/**
 * Story article — body.
 * Desktop: sticky side panel with "In this story" (chapters, active one tracks the scroll,
 * click to jump), the artist and a copy-link button. Reading column on the right with a large
 * drop cap, numbered chapter headings, a centred pull quote, a parallax photo and a staggered
 * three-photo "studio" strip. A thin terracotta bar along the top shows reading progress.
 */
export default function StoryArticle({ story }) {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-stories-story-article')


  const sectionRef = useRef(null)
  const bodyRef = useRef(null)
  const [progress, setProgress] = useState(0)
  const [activeId, setActiveId] = useState(START_ID)
  const [copied, setCopied] = useState(false)
  const { artist } = story

  const chapters = useMemo(
    () => [{ id: START_ID, text: 'Introduction' }, ...story.body.filter((b) => b.type === 'h' && b.id).map((b) => ({ id: b.id, text: b.text }))],
    [story.body]
  )

  // Reading progress + current chapter
  useEffect(() => {
    const onScroll = () => {
      const el = bodyRef.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const total = r.height - window.innerHeight * 0.6
      setProgress(Math.min(1, Math.max(0, (window.innerHeight * 0.4 - r.top) / Math.max(total, 1))))

      let current = START_ID
      chapters.forEach((c) => {
        const h = document.getElementById(c.id)
        if (h && h.getBoundingClientRect().top < window.innerHeight * 0.35) current = c.id
      })
      setActiveId(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [chapters])

  useGSAP(
    () => {
      gsap.utils.toArray('.sa-reveal').forEach((el) => {
        gsap.from(el, { y: 30, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } })
      })
      gsap.utils.toArray('.sa-frame').forEach((frame) => {
        gsap.fromTo(frame.querySelector('.sa-par'), { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true } })
      })
      gsap.from('.sa-side', { y: 24, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: sectionRef.current, start: 'top 75%' } })
    },
    { scope: sectionRef, dependencies: [story.id] }
  )

  const jump = (id) => (e) => {
    e.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard blocked — nothing to do */
    }
  }

  let chapterNo = 0

  return (
    <section ref={sectionRef} className="relative w-full font-master-body bg-[#FFFDF9] pt-6 sm:pt-10 pb-20 sm:pb-28">
      {/* Reading progress */}
      <div className="fixed top-0 inset-x-0 h-[3px] z-[60] pointer-events-none" aria-hidden="true">
        <div className="h-full bg-[#904528] origin-left" style={{ transform: `scaleX(${progress})` }} />
      </div>

      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10">
        {/* ============ Side panel ============ */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sa-side sticky top-32 space-y-10">
            <nav aria-label="In this story">
              <p className="text-[10px] font-semibold tracking-[0.26em] uppercase text-[#8C7F76]">{pageCopy('text01', "In this story")}</p>
              <ol className="mt-4 relative border-l border-[#221C19]/12">
                {chapters.map((c, i) => {
                  const on = c.id === activeId
                  return (
                    <li key={c.id}>
                      <a
                        href={`#${c.id}`}
                        onClick={jump(c.id)}
                        aria-current={on || undefined}
                        className={`relative flex items-baseline gap-3 py-2.5 pl-5 text-[14px] transition-colors ${on ? 'text-[#1C1613] font-semibold' : 'text-[#8C7F76] hover:text-[#1C1613]'}`}
                      >
                        <span className={`absolute -left-px top-0 bottom-0 w-[2px] bg-[#904528] origin-top transition-transform duration-500 ${on ? 'scale-y-100' : 'scale-y-0'}`} />
                        <span className={`font-master-heading italic text-[13px] ${on ? 'text-[#904528]' : ''}`}>{String(i + 1).padStart(2, '0')}</span>
                        {c.text}
                      </a>
                    </li>
                  )
                })}
              </ol>
              <p className="mt-4 pl-5 text-[12px] text-[#ADA29A]">{Math.round(progress * 100)}{pageCopy('text02', "% read")}</p>
            </nav>

            {artist && (
              <Link to={`/artists/${artist.slug}`} className="group flex items-center gap-3 pt-8 border-t border-[#221C19]/10">
                <span className="w-12 h-12 rounded-full overflow-hidden bg-[#EDE7DC] shrink-0">
                  <img src={artist.portrait} alt="" loading="lazy" className="w-full h-full object-cover" />
                </span>
                <span className="leading-tight min-w-0">
                  <span className="block font-master-heading text-[1.1rem] text-[#1C1613] group-hover:text-[#904528] transition-colors truncate">{artist.name}</span>
                  <span className="mt-1 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#904528]">{pageCopy('text03', "View profile ")}<Arrow />
                  </span>
                </span>
              </Link>
            )}

            <button
              type="button"
              onClick={copyLink}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-full border border-[#E3D7C6] bg-[#FFFDF9] text-[13px] font-medium text-[#4F4640] hover:border-[#904528]/60 transition-colors cursor-pointer"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
                <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
              </svg>
              <span aria-live="polite">{copied ? 'Link copied' : 'Copy link to story'}</span>
            </button>
          </div>
        </aside>

        {/* ============ Body ============ */}
        <article ref={bodyRef} id={START_ID} className="scroll-mt-32 lg:col-span-8 lg:col-start-5 max-w-[700px]">
          {story.body.map((b, i) => (
            <Block key={i} block={b} first={i === 0} n={b.type === 'h' ? ++chapterNo : 0} />
          ))}

          <div className="sa-reveal mt-14 pt-8 border-t border-[#221C19]/10 flex flex-wrap items-center justify-between gap-5">
            <div className="flex flex-wrap gap-2">
              {[story.kind, artist?.discipline, artist?.location?.split(', ').pop()].filter(Boolean).map((t) => (
                <span key={t} className="h-8 px-3.5 inline-flex items-center rounded-full bg-[#F4EFE6] text-[12px] font-medium text-[#6B615B]">
                  {t}
                </span>
              ))}
            </div>
            <button type="button" onClick={copyLink} className="lg:hidden text-[13px] font-semibold text-[#221C19] underline decoration-[#D48D3B] decoration-2 underline-offset-[6px] cursor-pointer">
              {copied ? 'Link copied' : 'Share this story'}
            </button>
          </div>
        </article>
      </div>
    </section>
  )
}
