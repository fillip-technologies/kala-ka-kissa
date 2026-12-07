import { useSection } from '../../../context/usePublicData.js'
import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../animations'


const Quote = () => (
  <svg width="26" height="20" viewBox="0 0 26 20" fill="currentColor" aria-hidden="true">
    <path d="M0 20V12.4C0 5.6 3.4 1.5 10.1 0l1.2 2.6C7.6 3.8 5.7 6.2 5.5 9.6H11V20H0Zm14.9 0V12.4C14.9 5.6 18.3 1.5 25 0l1.2 2.6c-3.7 1.2-5.6 3.6-5.8 7H26V20H14.9Z" />
  </svg>
)

const fmt = (n) => n.toLocaleString('en-IN')

/** Applications / selected (/ cities) — numbers count up when the card scrolls in. */
function Metrics({ story, light = false }) {
  const items = [
    { value: story.applications, label: 'applications' },
    { value: story.selected, label: 'artists selected' },
    story.cities ? { value: story.cities, label: 'cities' } : null,
  ].filter(Boolean)
  return (
    <dl className="flex flex-wrap gap-x-7 gap-y-3">
      {items.map((m) => (
        <div key={m.label}>
          <dt className="sr-only">{m.label}</dt>
          <dd className={`ss-count font-master-heading text-[1.9rem] sm:text-[2.2rem] leading-none tabular-nums ${light ? 'text-white' : 'text-[#904528]'}`} data-count={m.value}>
            {fmt(m.value)}
          </dd>
          <p className={`mt-1 text-[11.5px] font-semibold tracking-wide ${light ? 'text-white/75' : 'text-[#8C7F76]'}`} aria-hidden="true">
            {m.label}
          </p>
        </div>
      ))}
    </dl>
  )
}

/** Smaller story card: image with title; hover lifts a quote panel over the photo. */
function StoryCard({ story, className = '' }) {
  return (
    <article tabIndex={0} aria-label={`${story.title} by ${story.organiser}`} className={`ss-card group relative overflow-hidden rounded-[26px] bg-[#EFE6D8] min-h-[300px] outline-none focus-visible:ring-4 focus-visible:ring-[#904528]/30 ${className}`}>
      <div className="ss-media absolute inset-0">
        <img src={story.image} alt="" loading="lazy" className="w-full h-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-110" draggable="false" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/0" aria-hidden="true" />

      <div className="relative h-full flex flex-col justify-between p-6 sm:p-7">
        <span className="self-start px-3 py-1 rounded-full bg-[#FFFDF9]/92 text-[10px] font-bold tracking-[0.16em] uppercase text-[#221C19]">
          {story.type} · {story.city}
        </span>

        <div className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-2">
          <h3 className="font-master-heading text-[1.5rem] sm:text-[1.7rem] leading-tight text-white">{story.title}</h3>
          <p className="mt-1 text-[13px] text-white/75">by {story.organiser}</p>
          <div className="mt-5">
            <Metrics story={story} light />
          </div>
        </div>
      </div>

      {/* Quote on hover / focus */}
      <div className="absolute inset-x-3 bottom-3 rounded-[20px] bg-[#FFFDF9] p-5 translate-y-[115%] group-hover:translate-y-0 group-focus-within:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] shadow-[0_20px_40px_-20px_rgba(0,0,0,0.6)]">
        <span className="text-[#D48D3B]">
          <Quote />
        </span>
        <p className="mt-2 font-master-heading italic text-[1.05rem] leading-snug text-[#1C1613]">{story.quote}</p>
        <p className="mt-3 text-[12px] text-[#6B615B]">
          <span className="font-semibold text-[#221C19]">{story.person}</span> · {story.role}
        </p>
      </div>
    </article>
  )
}

/**
 * Submit an Opportunity page — "Calls that found their artists".
 * Image-led proof for organisers: one featured story (large photo + organiser quote + results)
 * beside two stories that reveal their quote on hover, then a strip of headline numbers.
 * Motion: photos clip-reveal upwards, numbers count up, featured quote card slides in.
 */
export default function SubmitOpportunityStories() {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-submit-opportunity-submit-opportunity-stories')
  const { ORGANISER_STATS, SUCCESS_STORIES } = useSection('submit-opportunity-content').content


  const sectionRef = useRef(null)
  const [featured, ...rest] = SUCCESS_STORIES

  useGSAP(
    () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const st = { trigger: sectionRef.current, start: 'top 72%' }
      gsap.from('.ss-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.ss-fade', { y: 22, opacity: 0, duration: 0.8, stagger: 0.08, delay: 0.25, ease: 'power3.out', scrollTrigger: st })

      if (!reduced) {
        // Photos wipe up into view
        gsap.utils.toArray('.ss-card, .ss-feature').forEach((card, i) => {
          const trigger = { trigger: card, start: 'top 85%' }
          gsap.fromTo(
            card,
            { clipPath: 'inset(100% 0% 0% 0% round 26px)' },
            { clipPath: 'inset(0% 0% 0% 0% round 26px)', duration: 1.3, delay: i * 0.12, ease: 'power4.inOut', scrollTrigger: trigger, clearProps: 'clipPath' }
          )
          gsap.from(card.querySelector('.ss-media'), { scale: 1.3, duration: 1.8, delay: i * 0.12, ease: 'power3.out', scrollTrigger: trigger })
        })
        gsap.from('.ss-quote', { y: 60, opacity: 0, duration: 1, delay: 0.7, ease: 'power3.out', scrollTrigger: { trigger: '.ss-feature', start: 'top 80%' } })

        // Count numbers up from zero
        gsap.utils.toArray('.ss-count').forEach((el) => {
          const end = Number(el.dataset.count)
          const suffix = el.dataset.suffix ?? ''
          const o = { v: 0 }
          el.textContent = `0${suffix}`
          gsap.to(o, {
            v: end,
            duration: 1.8,
            ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top 92%' },
            onUpdate: () => {
              el.textContent = `${fmt(Math.round(o.v))}${suffix}`
            },
          })
        })

        gsap.from('.ss-stat', { y: 30, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.ss-stats', start: 'top 88%' } })
        gsap.from('.ss-divider', { scaleY: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.ss-stats', start: 'top 88%' } })
      }
    },
    { scope: sectionRef }
  )

  return (
    <section ref={sectionRef} id="organiser-stories" className="w-full overflow-x-clip font-master-body text-[#221C19] bg-[#FFFDF9] py-20 sm:py-28 md:py-32">
      <div className="max-w-7xl mx-auto px-5 sm:px-10 lg:px-16">
        {/* ============ Header ============ */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-12 sm:mb-16">
          <div>
            <div className="ss-fade flex items-center gap-4 mb-6 sm:mb-8">
              <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
              <span className="text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">{pageCopy('text01', "From organisers")}</span>
              <span className="hidden sm:inline font-master-heading italic text-base text-[#8C7F76]">{pageCopy('text02', "— in their words")}</span>
            </div>
            <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[0.98] text-[2.6rem] sm:text-6xl lg:text-[4.2rem]">
              <span className="block overflow-hidden pb-[0.08em]">
                <span className="ss-line block">{pageCopy('text03', "Calls that found")}</span>
              </span>
              <span className="block overflow-hidden pb-[0.08em] pl-[0.9em]">
                <span className="ss-line block">{pageCopy('text04', "their ")}<span className="italic font-medium text-[#904528]">{pageCopy('text05', "artists")}</span>
                  <span className="text-[#D48D3B]">.</span>
                </span>
              </span>
            </h2>
          </div>
          <p className="ss-fade max-w-sm lg:text-right lg:pb-3 text-sm sm:text-[15px] leading-relaxed text-[#5C534D]">{pageCopy('text06', "Galleries, festivals and studios have used Kala Ka Kissa to reach artists far beyond their usual circles. Here's how it went.")}</p>
        </div>

        {/* ============ Stories ============ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
          {/* Featured */}
          <article className="ss-feature group relative lg:col-span-7 overflow-hidden rounded-[26px] bg-[#EFE6D8] min-h-[560px] lg:min-h-[640px]">
            <div className="ss-media absolute inset-0">
              <img src={featured.image} alt="" className="w-full h-full object-cover transition-transform duration-[1600ms] ease-out group-hover:scale-105" draggable="false" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/10" aria-hidden="true" />

            <div className="relative h-full min-h-[inherit] flex flex-col justify-between p-6 sm:p-9">
              <div className="flex items-start justify-between gap-4">
                <span className="px-3 py-1 rounded-full bg-[#FFFDF9]/92 text-[10px] font-bold tracking-[0.16em] uppercase text-[#221C19]">
                  {featured.type} · {featured.city}
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2F7A4B] text-[10.5px] font-semibold text-white">
                  <span className="w-1.5 h-1.5 rounded-full bg-white" />{pageCopy('text07', "Fully cast")}</span>
              </div>

              <div>
                <h3 className="font-master-heading text-[2rem] sm:text-[2.6rem] leading-[1.05] text-white max-w-md">{featured.title}</h3>
                <p className="mt-1.5 text-[14px] text-white/75">{pageCopy('text08', "by ")}{featured.organiser}</p>
                <div className="mt-6">
                  <Metrics story={featured} light />
                </div>

                <figure className="ss-quote mt-7 sm:mt-8 rounded-[22px] bg-[#FFFDF9] p-5 sm:p-6 sm:max-w-[520px] shadow-[0_24px_50px_-24px_rgba(0,0,0,0.6)]">
                  <span className="text-[#D48D3B]">
                    <Quote />
                  </span>
                  <blockquote className="mt-2 font-master-heading italic text-[1.15rem] sm:text-[1.3rem] leading-snug text-[#1C1613]">{featured.quote}</blockquote>
                  <figcaption className="mt-3 text-[12.5px] text-[#6B615B]">
                    <span className="font-semibold text-[#221C19]">{featured.person}</span> · {featured.role}
                  </figcaption>
                </figure>
              </div>
            </div>
          </article>

          {/* Two smaller stories */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5 sm:gap-6">
            {rest.map((s) => (
              <StoryCard key={s.title} story={s} className="lg:min-h-0" />
            ))}
          </div>
        </div>

        {/* ============ Numbers ============ */}
        <dl className="ss-stats mt-14 sm:mt-20 grid grid-cols-2 lg:grid-cols-4 gap-y-10">
          {ORGANISER_STATS.map((s, i) => (
            <div key={s.label} className="relative px-4 sm:px-6 lg:px-8 odd:pl-0 lg:odd:pl-8 lg:first:pl-0">
              {i > 0 && <span className={`ss-divider absolute left-0 top-1 bottom-1 w-px bg-[#221C19]/12 origin-top ${i === 2 ? 'hidden lg:block' : ''}`} aria-hidden="true" />}
              <div className="ss-stat flex flex-col">
                <dt className="order-2 mt-2 text-[13px] sm:text-[14px] text-[#6B615B]">{s.label}</dt>
                <dd className="ss-count order-1 font-master-heading text-[2.8rem] sm:text-[3.6rem] lg:text-[4.2rem] leading-none tracking-[-0.02em] text-[#1C1613] tabular-nums" data-count={s.value} data-suffix={s.suffix ?? ''}>
                  {fmt(s.value)}
                  {s.suffix ?? ''}
                </dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
