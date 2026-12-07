import { useSection } from '../../context/usePublicData.js'
import { usePublicData } from '../../context/usePublicData.js'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap, ScrollTrigger } from '../../animations'
import DisciplineIcon from '../opportunities/DisciplineIcon'
import { DISCIPLINES, OPPORTUNITY_TYPES, daysLeft, formatDeadline, coverFor } from '../../data/opportunities'

const MAX_ON_HOME = 5
// Warm tints so each card in the stack reads as its own layer
const TINTS = ['#FFFDF9', '#FAF1E7', '#F6EADD', '#FBF5EE', '#F3E5D7']

const disciplineLabel = (key) => DISCIPLINES.find((d) => d.key === key)?.label ?? key
const pad = (n) => String(n).padStart(2, '0')
const closesText = (left) => {
  if (left === 0) return 'Closes today'
  if (left === 1) return 'Closes tomorrow'
  return `${left} days left`
}

const ArrowIcon = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

/**
 * Homepage Section 9 — Artist Opportunities (Req. 2.7)
 *
 * Scroll-driven stacking cards: each opportunity pins near the top and the
 * next one slides over it while the ones beneath shrink back. A sticky side
 * panel tracks progress (01 / 05) and highlights the card in view.
 */
export default function ArtistOpportunities() {
  const { copy } = useSection('home-artist-opportunities')

  // Live API records; the visual markup below is unchanged.
  const { opportunities } = usePublicData()


  const sectionRef = useRef(null)
  const carouselRef = useRef(null)
  const [now] = useState(() => Date.now())
  const [active, setActive] = useState(0)
  const [mobileActive, setMobileActive] = useState(0)

  // Phone carousel: which card is centred
  const onCarouselScroll = () => {
    const el = carouselRef.current
    const first = el?.firstElementChild
    if (!el || !first) return
    const step = first.getBoundingClientRect().width + 16 // card width + gap-4
    setMobileActive(Math.min(items.length - 1, Math.max(0, Math.round(el.scrollLeft / step))))
  }

  const items = opportunities
    .filter((o) => daysLeft(o.deadline, now) >= 0)
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .slice(0, MAX_ON_HOME)

  useGSAP(
    () => {
      // Header
      const st = { trigger: sectionRef.current, start: 'top 72%' }
      gsap.from('.op-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.op-fade', { y: 20, opacity: 0, duration: 0.9, stagger: 0.1, delay: 0.3, scrollTrigger: st })

      const cards = gsap.utils.toArray('.op-stack-card')
      const mm = gsap.matchMedia()

      // Phone carousel: cards slide in from the right once
      mm.add('(max-width: 767px)', () => {
        gsap.from('.op-m-card', {
          x: 60,
          opacity: 0,
          duration: 0.9,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.op-m-carousel', start: 'top 85%' },
        })
      })

      cards.forEach((card, i) => {
        const inner = card.querySelector('.op-stack-inner')

        // Card rises in as it enters
        gsap.from(inner, {
          y: 80,
          rotate: i % 2 ? 1.5 : -1.5,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: { trigger: card, start: 'top 92%' },
        })

        // Image drifts inside its frame while the card is on screen
        gsap.fromTo(
          card.querySelector('.op-stack-img'),
          { yPercent: -8, scale: 1.12 },
          {
            yPercent: 8,
            scale: 1.12,
            ease: 'none',
            scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true },
          }
        )

        // Track which card is in view
        ScrollTrigger.create({
          trigger: card,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => self.isActive && setActive(i),
        })

        // When the NEXT card slides over, push this one back
        // (stacking only from md up — on phones cards are taller than the screen, so they scroll normally)
        const next = cards[i + 1]
        if (next) {
          mm.add('(min-width: 768px)', () => {
            const st = { trigger: next, start: 'top 85%', end: 'top 25%', scrub: true }
            // Cards stay fully opaque (no text bleed-through); a soft shade darkens them instead
            gsap.to(inner, { scale: 0.92, ease: 'none', scrollTrigger: st })
            gsap.to(card.querySelector('.op-shade'), { opacity: 0.14, ease: 'none', scrollTrigger: st })
          })
        }
      })

      // Progress bar across the whole stack
      gsap.fromTo(
        '.op-progress',
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { trigger: '.op-stack', start: 'top 60%', end: 'bottom 70%', scrub: true },
        }
      )
    },
    { scope: sectionRef }
  )

  if (!items.length) return null

  return (
    <section id="opportunities" ref={sectionRef} className="relative w-full overflow-x-clip bg-[#FFFDF9] text-[#221C19] py-20 sm:py-28 md:py-32">
      {/* Decorative oversized word */}
      <span
        aria-hidden="true"
        className="pointer-events-none select-none absolute -top-6 sm:-top-10 right-[-2vw] font-master-heading italic text-[22vw] md:text-[16vw] leading-none text-[#904528]/[0.04]"
      >{copy('text01', "Open call")}</span>

      <div className="relative w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* ================= Sticky side panel ================= */}
        <aside className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <div className="op-fade flex items-center gap-4 mb-6 sm:mb-8">
              <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
              <span className="font-master-body text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">{copy('text02', "Artist Opportunities")}</span>
            </div>

            <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[0.98] text-[3rem] sm:text-6xl lg:text-[4.25rem]">
              <span className="block overflow-hidden pb-[0.08em]">
                <span className="op-line block">{copy('text03', "Your next")}</span>
              </span>
              <span className="block overflow-hidden pb-[0.08em]">
                <span className="op-line block">{copy('text04', "stage is")}</span>
              </span>
              <span className="block overflow-hidden pb-[0.08em] pl-[0.9em]">
                <span className="op-line block">
                  <span className="italic font-medium text-[#904528]">{copy('text05', "waiting")}</span>
                  <span className="text-[#D48D3B]">.</span>
                </span>
              </span>
            </h2>

            <p className="op-fade mt-6 max-w-sm font-master-body text-sm sm:text-[15px] leading-relaxed text-[#6B615B]">{copy('text06', "Open calls, auditions, competitions and collaborations — for every kind of artist.")}</p>

            {/* Progress (desktop) */}
            <div className="op-fade hidden lg:block mt-10">
              <div className="flex items-end justify-between">
                <span className="font-master-heading text-6xl leading-none text-[#1C1613] tabular-nums">
                  {pad(active + 1)}
                </span>
                <span className="pb-1 font-master-body text-xs font-semibold tracking-[0.2em] text-[#9E948D]">
                  / {pad(items.length)}
                </span>
              </div>
              <div className="mt-4 h-[3px] w-full rounded-full bg-[#221C19]/10 overflow-hidden">
                <div className="op-progress h-full w-full origin-left bg-[#904528]" />
              </div>

              <ol className="mt-6 flex flex-col gap-2.5 [@media(max-height:860px)]:hidden">
                {items.map((o, i) => (
                  <li
                    key={o.id}
                    className={`flex items-center gap-3 font-master-body text-[13px] transition-all duration-500 ${
                      i === active ? 'text-[#1C1613] translate-x-1.5' : 'text-[#B5ABA3]'
                    }`}
                  >
                    <span
                      className={`grid place-items-center w-7 h-7 rounded-full transition-colors duration-500 ${
                        i === active ? 'bg-[#904528] text-white' : 'bg-[#F3EEE5] text-[#B5ABA3]'
                      }`}
                    >
                      <DisciplineIcon discipline={o.disciplines[0]} size={13} />
                    </span>
                    <span className={`truncate ${i === active ? 'font-semibold' : ''}`}>{o.title}</span>
                  </li>
                ))}
              </ol>
            </div>

            <Link
              to="/opportunities"
              className="op-fade group/link mt-10 inline-flex items-center gap-3 font-master-body text-[11px] font-semibold tracking-[0.3em] uppercase text-[#221C19]"
            >{copy('text07', "View all opportunities")}<span className="flex items-center text-[#904528] transition-transform duration-300 group-hover/link:translate-x-1.5">
                <span className="w-8 h-px bg-current" />
                <svg width="8" height="10" viewBox="0 0 8 10" fill="currentColor" aria-hidden="true">
                  <path d="M0 0l8 5-8 5z" />
                </svg>
              </span>
            </Link>
          </div>
        </aside>

        {/* ================= Phone: swipe carousel ================= */}
        <div className="md:hidden -mt-2">
          <div className="flex items-center justify-between mb-4">
            <span className="font-master-heading text-3xl leading-none text-[#1C1613] tabular-nums">
              {pad(mobileActive + 1)}
              <span className="ml-1 font-master-body text-xs font-semibold tracking-[0.2em] text-[#9E948D]">/ {pad(items.length)}</span>
            </span>
            <span className="font-master-body text-[10px] font-semibold tracking-[0.24em] uppercase text-[#9E948D]">{copy('text08', "Swipe →")}</span>
          </div>
          <div className="mb-5 h-[3px] w-full rounded-full bg-[#221C19]/10 overflow-hidden">
            <div
              className="h-full bg-[#904528] transition-[width] duration-500 ease-out"
              style={{ width: `${((mobileActive + 1) / items.length) * 100}%` }}
            />
          </div>

          <div
            ref={carouselRef}
            onScroll={onCarouselScroll}
            className="op-m-carousel -mx-6 px-6 flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-px-6 pb-6"
            style={{ scrollbarWidth: 'none' }}
          >
            {items.map((o, i) => {
              const left = daysLeft(o.deadline, now)
              const urgent = left <= 7
              const disc = o.disciplines[0]
              return (
                <article
                  key={o.id}
                  className="op-m-card shrink-0 w-[84%] snap-start flex flex-col rounded-[24px] overflow-hidden border border-[#E8DDCF] shadow-[0_18px_36px_-24px_rgba(34,28,25,0.45)]"
                  style={{ backgroundColor: TINTS[i % TINTS.length] }}
                >
                  <div className="relative h-40 overflow-hidden">
                    <img src={coverFor(o)} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" />
                    <span className="absolute top-3 left-4 font-master-heading italic text-4xl leading-none text-white/95 drop-shadow-[0_3px_10px_rgba(0,0,0,0.45)]">
                      {pad(i + 1)}
                    </span>
                    <span
                      className={`absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-master-body text-[10px] font-semibold ${
                        urgent ? 'bg-[#904528] text-white' : 'bg-white/95 text-[#4F4640]'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${urgent ? 'bg-white animate-pulse' : 'bg-[#D48D3B]'}`} />
                      {closesText(left)}
                    </span>
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 font-master-body text-[9px] font-bold tracking-[0.18em] uppercase text-[#904528]">
                      <DisciplineIcon discipline={disc} size={11} />
                      {disciplineLabel(disc)}
                    </span>
                  </div>

                  <div className="flex flex-col flex-1 p-5">
                    <span className="font-master-body text-[10px] font-bold tracking-[0.2em] uppercase text-[#904528]">
                      {OPPORTUNITY_TYPES[o.type] ?? o.type}
                    </span>
                    <h3 className="mt-1.5 font-master-heading text-[1.45rem] leading-[1.12] text-[#1C1613]">{o.title}</h3>
                    <p className="mt-1 font-master-body text-xs text-[#8C7F76] truncate">{copy('text09', "by ")}{o.organiser}</p>

                    <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 pt-3.5 border-t border-[#221C19]/10">
                      <div>
                        <dt className="font-master-body text-[9px] font-semibold tracking-[0.18em] uppercase text-[#9E948D]">{copy('text10', "Reward")}</dt>
                        <dd className="mt-0.5 font-master-body text-[12px] font-medium leading-snug text-[#221C19]">{o.reward}</dd>
                      </div>
                      <div>
                        <dt className="font-master-body text-[9px] font-semibold tracking-[0.18em] uppercase text-[#9E948D]">{copy('text11', "Deadline")}</dt>
                        <dd className="mt-0.5 font-master-body text-[12px] font-medium leading-snug text-[#221C19]">{formatDeadline(o.deadline)}</dd>
                      </div>
                    </dl>

                    <Link
                      to={`/opportunities/${o.slug}`}
                      className="mt-auto pt-0 self-start"
                    >
                      <span className="mt-5 inline-flex items-center gap-2 h-10 px-5 rounded-full bg-[#221C19] text-white font-master-body text-xs font-semibold tracking-wide">{copy('text12', "Apply now ")}<ArrowIcon size={13} />
                      </span>
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>
        </div>

        {/* ================= Desktop/tablet: stacking cards ================= */}
        <div className="op-stack hidden md:flex lg:col-span-8 flex-col gap-8 lg:gap-10 pb-4">
          {items.map((o, i) => {
            const left = daysLeft(o.deadline, now)
            const urgent = left <= 7
            const disc = o.disciplines[0]
            return (
              <div
                key={o.id}
                className="op-stack-card relative md:sticky md:[top:var(--stack-top)]"
                style={{ '--stack-top': `calc(5.5rem + ${i * 14}px)` }}
              >
                <article
                  className="op-stack-inner group relative origin-top grid grid-cols-1 md:grid-cols-[0.95fr_1.05fr] rounded-[30px] overflow-hidden border border-[#E8DDCF] shadow-[0_-10px_40px_-20px_rgba(34,28,25,0.25),0_30px_60px_-35px_rgba(34,28,25,0.5)]"
                  style={{ backgroundColor: TINTS[i % TINTS.length] }}
                >
                  {/* Darkens as the next card covers this one */}
                  <div className="op-shade pointer-events-none absolute inset-0 z-20 bg-[#1C1613] opacity-0" />
                  {/* Image */}
                  <div className="relative h-56 sm:h-64 md:h-auto md:min-h-[440px] overflow-hidden">
                    <img src={coverFor(o)} alt="" loading="lazy" className="op-stack-img absolute inset-0 w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/10" />
                    <span className="absolute top-5 left-5 font-master-heading italic text-5xl sm:text-6xl leading-none text-white/95 drop-shadow-[0_4px_14px_rgba(0,0,0,0.45)]">
                      {pad(i + 1)}
                    </span>
                    <span className="absolute bottom-5 left-5 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/90 font-master-body text-[10px] font-bold tracking-[0.2em] uppercase text-[#904528]">
                      <DisciplineIcon discipline={disc} size={13} />
                      {disciplineLabel(disc)}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="flex flex-col p-6 sm:p-8 lg:p-10">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full border border-[#904528]/35 font-master-body text-[10px] font-bold tracking-[0.2em] uppercase text-[#904528]">
                        {OPPORTUNITY_TYPES[o.type] ?? o.type}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-master-body text-[11px] font-semibold ${
                          urgent ? 'bg-[#904528] text-white' : 'bg-white border border-[#221C19]/10 text-[#4F4640]'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${urgent ? 'bg-white animate-pulse' : 'bg-[#D48D3B]'}`} />
                        {closesText(left)}
                      </span>
                    </div>

                    <h3 className="mt-5 font-master-heading text-[1.9rem] sm:text-[2.3rem] leading-[1.08] text-[#1C1613]">
                      {o.title}
                    </h3>
                    <p className="mt-2 font-master-body text-[13px] text-[#8C7F76]">{copy('text13', "by ")}<span className="font-semibold text-[#4F4640]">{o.organiser}</span>
                    </p>
                    <p className="mt-4 font-master-body text-sm sm:text-[15px] leading-relaxed text-[#5C534D]">{o.description}</p>

                    <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 pt-5 border-t border-[#221C19]/10">
                      {[
                        ['Eligibility', o.eligibility],
                        ['Reward', o.reward],
                        ['Location', `${o.location} · ${o.mode}`],
                        ['Deadline', formatDeadline(o.deadline)],
                      ].map(([label, value]) => (
                        <div key={label} className="flex flex-col gap-1">
                          <dt className="font-master-body text-[10px] font-semibold tracking-[0.2em] uppercase text-[#9E948D]">{label}</dt>
                          <dd className="font-master-body text-[13px] font-medium leading-snug text-[#221C19]">{value}</dd>
                        </div>
                      ))}
                    </dl>

                    <div className="mt-auto pt-7">
                      <Link
                        to={`/opportunities/${o.slug}`}
                        className="inline-flex items-center gap-2.5 h-12 px-7 rounded-full bg-[#221C19] text-white font-master-body text-[13px] font-semibold tracking-wide hover:bg-[#904528] transition-colors duration-300"
                      >{copy('text14', "Apply now ")}<ArrowIcon />
                      </Link>
                    </div>
                  </div>
                </article>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
