import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../animations'
import { news, NEWS_CATEGORIES, formatNewsDate } from '../../data/news'
import { useSection } from '../../context/useSiteContent'

const ArrowIcon = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

/**
 * Homepage Section 11 — Art News (Req. 2.4)
 * Newspaper front page: scrolling headline ticker, a lead story and a
 * numbered column of the latest headlines.
 */ 
export default function ArtNews() {
  const t = useSection('home-art-news')
  const sectionRef = useRef(null)
  const sorted = [...news].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  const [lead, ...rest] = sorted
  const latest = rest.slice(0, 4) 

  useGSAP(
    () => {
      const st = { trigger: sectionRef.current, start: 'top 72%' }
      gsap.from('.an-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.an-fade', { y: 20, opacity: 0, duration: 0.9, stagger: 0.1, delay: 0.3, scrollTrigger: st }) 

      // Infinite headline ticker (track holds two copies → move by half)
      const ticker = gsap.to('.an-ticker-track', { xPercent: -50, duration: 40, ease: 'none', repeat: -1 })
      const tickerEl = sectionRef.current.querySelector('.an-ticker')
      const pause = () => ticker.pause()
      const play = () => ticker.play()
      tickerEl?.addEventListener('mouseenter', pause)
      tickerEl?.addEventListener('mouseleave', play)

      // Lead story: image wipes open, then settles from zoom; slow parallax
      const leadST = { trigger: '.an-lead', start: 'top 80%' }
      gsap.fromTo(
        '.an-lead-img',
        { clipPath: 'inset(0% 0% 100% 0% round 24px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 24px)', duration: 1.4, ease: 'power4.inOut', scrollTrigger: leadST }
      )
      gsap.from('.an-lead-img img', { scale: 1.3, duration: 1.8, ease: 'power3.out', scrollTrigger: leadST })
      gsap.from('.an-lead-text > *', { y: 30, opacity: 0, duration: 0.9, stagger: 0.08, delay: 0.5, ease: 'power3.out', scrollTrigger: leadST })

      // Headline rows: rule draws across, then the row rises
      gsap.utils.toArray('.an-row').forEach((row, i) => {
        const rowST = { trigger: '.an-list', start: 'top 80%' }
        gsap.from(row.querySelector('.an-rule'), { scaleX: 0, duration: 1, delay: i * 0.12, ease: 'power3.inOut', scrollTrigger: rowST })
        gsap.from(row.querySelector('.an-row-inner'), { y: 30, opacity: 0, duration: 0.9, delay: 0.2 + i * 0.12, ease: 'power3.out', scrollTrigger: rowST })
      })

      return () => {
        tickerEl?.removeEventListener('mouseenter', pause)
        tickerEl?.removeEventListener('mouseleave', play)
      }
    },
    { scope: sectionRef }
  )

  if (!lead) return null
  const tickerItems = [...sorted, ...sorted]

  return (
    <section id="news" ref={sectionRef} className="relative w-full overflow-x-clip bg-[#FFFDF9] text-[#221C19] py-20 sm:py-28 md:py-32">
      <div className="relative w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        {/* ================= Header ================= */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-10 sm:mb-12">
          <div className="max-w-3xl">
            <div className="an-fade flex items-center gap-4 mb-6 sm:mb-8">
              <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
              <span className="font-master-body text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">
                {t('text01', "Art News")}
              </span>
              <span className="hidden sm:inline font-master-heading italic text-base text-[#8C7F76]">{t('text02', "— the kala chronicle")}</span>
            </div>

            <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[0.98] text-[3rem] sm:text-6xl md:text-[clamp(3.5rem,5vw,5.25rem)]">
              <span className="block overflow-hidden pb-[0.08em]">
                <span className="an-line block">{t('text03', "What's moving")}</span>
              </span>
              <span className="block overflow-hidden pb-[0.08em] pl-[0.9em]">
                <span className="an-line block">
                  {t('text04', "the ")}<span className="italic font-medium text-[#904528]">{t('text05', "art world")}</span>
                  <span className="text-[#D48D3B]">.</span>
                </span>
              </span>
            </h2>
          </div>

          <div className="an-fade flex flex-col items-start lg:items-end gap-5 lg:pb-3">
            <p className="max-w-xs lg:text-right font-master-body text-sm sm:text-[15px] leading-relaxed text-[#6B615B]">
              {t('text06', "Announcements, exhibitions and the developments shaping Indian art and craft.")}
            </p>
            <Link
              to="/news"
              className="group/link inline-flex items-center gap-3 font-master-body text-[11px] font-semibold tracking-[0.3em] uppercase text-[#221C19]"
            >
              {t('text07', "All news")}
              <span className="flex items-center text-[#904528] transition-transform duration-300 group-hover/link:translate-x-1.5">
                <span className="w-8 h-px bg-current" />
                <svg width="8" height="10" viewBox="0 0 8 10" fill="currentColor" aria-hidden="true">
                  <path d="M0 0l8 5-8 5z" />
                </svg>
              </span>
            </Link>
          </div>
        </div>

        {/* ================= Ticker ================= */}
        <div className="an-fade an-ticker relative flex items-center mb-12 sm:mb-14 rounded-full bg-[#904528] text-white overflow-hidden h-12">
          <span className="relative z-10 shrink-0 flex items-center gap-2 h-full pl-4 pr-3 sm:pl-5 sm:pr-4 bg-[#221C19] font-master-body text-[10px] sm:text-[11px] font-bold tracking-[0.24em] uppercase">
            <span className="w-2 h-2 rounded-full bg-[#E5484D] animate-pulse" />
            {t('text08', "Latest")}
          </span>
          <div className="relative flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_4%,#000_96%,transparent)]">
            <div className="an-ticker-track flex w-max">
              {tickerItems.map((n, i) => (
                <Link
                  key={`${n.id}-${i}`}
                  to={`/news/${n.slug}`}
                  className="flex items-center gap-3 px-6 font-master-body text-[13px] whitespace-nowrap hover:text-[#F0C38C] transition-colors"
                >
                  <span className="font-semibold text-[#F0C38C] uppercase text-[10px] tracking-[0.2em]">{NEWS_CATEGORIES[n.category]}</span>
                  {n.title}
                  <span className="text-white/40">✦</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* ================= Lead + list ================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14">
          {/* Lead story */}
          <article className="an-lead group lg:col-span-7">
            <Link to={`/news/${lead.slug}`} className="an-lead-img relative block aspect-[16/10] rounded-[24px] overflow-hidden bg-[#EDE7DC]">
              <img
                src={lead.cover}
                alt={lead.title}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
              <span className="absolute top-5 left-5 px-3.5 py-1.5 rounded-full bg-white/95 font-master-body text-[10px] font-bold tracking-[0.22em] uppercase text-[#904528]">
                {NEWS_CATEGORIES[lead.category]}
              </span>
              <span className="absolute top-5 right-5 px-3 py-1.5 rounded-full bg-[#904528] font-master-body text-[10px] font-bold tracking-[0.2em] uppercase text-white">
                {t('text09', "Lead story")}
              </span>
            </Link>

            <div className="an-lead-text pt-7">
              <p className="font-master-body text-[11px] font-semibold tracking-[0.18em] uppercase text-[#9E948D]">
                {formatNewsDate(lead.publishedAt)} · {lead.readTime}
              </p>
              <Link to={`/news/${lead.slug}`} className="block">
                <h3 className="mt-3 font-master-heading text-[2rem] sm:text-[2.6rem] leading-[1.08] tracking-[-0.01em] text-[#1C1613] transition-colors duration-300 group-hover:text-[#904528]">
                  {lead.title}
                </h3>
              </Link>
              <p className="mt-4 max-w-2xl font-master-body text-[15px] sm:text-base leading-relaxed text-[#5C534D]">
                {lead.excerpt}
              </p>
              <Link
                to={`/news/${lead.slug}`}
                className="group/rm mt-6 inline-flex items-center gap-3 font-master-body text-[13px] font-semibold text-[#221C19] hover:text-[#904528] transition-colors"
              >
                {t('text10', "Read the full story")}
                <span className="grid place-items-center w-9 h-9 rounded-full border border-[#221C19]/20 transition-all duration-300 group-hover/rm:bg-[#904528] group-hover/rm:border-[#904528] group-hover/rm:text-white">
                  <ArrowIcon size={14} />
                </span>
              </Link>
            </div>
          </article>

          {/* Latest headlines */}
          <div className="an-list lg:col-span-5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-master-heading text-2xl sm:text-[1.75rem] text-[#1C1613]">
                {t('text11', "Latest ")}<span className="italic text-[#904528]">{t('text12', "headlines")}</span>
              </h3>
              <span className="font-master-body text-[10px] font-semibold tracking-[0.22em] uppercase text-[#9E948D]">
                {formatNewsDate(sorted[0].publishedAt)}
              </span>
            </div>

            <ol>
              {latest.map((n, i) => (
                <li key={n.id} className="an-row relative">
                  <span className="an-rule absolute inset-x-0 top-0 h-px bg-[#221C19]/12 origin-left" />
                  <Link to={`/news/${n.slug}`} className="an-row-inner group grid grid-cols-[auto_1fr_76px] sm:grid-cols-[auto_1fr_92px] items-center gap-4 py-5">
                    <span className="self-start pt-0.5 font-master-heading italic text-2xl leading-none text-[#904528]/45 group-hover:text-[#904528] transition-colors duration-300">
                      {String(i + 2).padStart(2, '0')}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-master-body text-[10px] font-bold tracking-[0.2em] uppercase text-[#904528]">
                        {NEWS_CATEGORIES[n.category]}
                        <span className="text-[#B5ABA3] font-semibold tracking-[0.1em]"> · {formatNewsDate(n.publishedAt)}</span>
                      </span>
                      <span className="mt-1.5 block font-master-heading text-[1.1rem] sm:text-[1.2rem] leading-snug text-[#1C1613] transition-colors duration-300 group-hover:text-[#904528] line-clamp-2">
                        {n.title}
                      </span>
                    </span>
                    <span className="relative aspect-square rounded-2xl overflow-hidden bg-[#EDE7DC]">
                      <img
                        src={n.cover}
                        alt=""
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                      />
                    </span>
                  </Link>
                </li>
              ))}
              <li className="an-row relative">
                <span className="an-rule absolute inset-x-0 top-0 h-px bg-[#221C19]/12 origin-left" />
              </li>
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
