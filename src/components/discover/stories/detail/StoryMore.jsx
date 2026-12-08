import { useSection } from '../../../../context/usePublicData.js'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../../animations'
import StoryCard from '../StoryCard'

const Arrow = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

/**
 * Story article — end of page: a big "Next story" banner, then three more stories.
 */
export default function StoryMore({ next, related }) {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-stories-story-more')


  const sectionRef = useRef(null)

  useGSAP(
    () => {
      const st = { trigger: sectionRef.current, start: 'top 78%' }
      gsap.from('.smo-next', { y: 40, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: st })
      gsap.from('.sl-card', { y: 40, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: '.smo-grid', start: 'top 82%' } })
    },
    { scope: sectionRef, dependencies: [next.id] }
  )

  return (
    <section ref={sectionRef} className="w-full font-master-body bg-[#FFFDF9] py-20 sm:py-28">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        {/* ============ Next story ============ */}
        <Link to={`/stories/${next.slug}`} className="smo-next group grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-center">
          <span className="md:col-span-5 block aspect-[4/3] rounded-[24px] overflow-hidden bg-[#EDE7DC]">
            <img src={next.cover} alt="" loading="lazy" className="w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105" />
          </span>
          <span className="md:col-span-7 block">
            <span className="flex items-center gap-4">
              <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
              <span className="text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">{pageCopy('text01', "Next story")}</span>
            </span>
            <span className="mt-5 block font-master-heading text-[2.3rem] sm:text-5xl lg:text-[3.6rem] leading-[1.02] tracking-[-0.02em] text-[#1C1613] group-hover:text-[#904528] transition-colors">
              {next.title}
              <span className="text-[#D48D3B]">.</span>
            </span>
            <span className="mt-4 block max-w-lg text-[15px] leading-relaxed text-[#5C534D]">{next.excerpt}</span>
            <span className="mt-6 inline-flex items-center gap-3 text-[13px] font-semibold text-[#221C19]">
              {next.artist?.name} · {next.readTime}
              <span className="grid place-items-center w-10 h-10 rounded-full bg-[#221C19] text-white transition-all duration-300 group-hover:bg-[#904528] group-hover:translate-x-1">
                <Arrow />
              </span>
            </span>
          </span>
        </Link>

        {/* ============ More stories ============ */}
        <div className="mt-24 sm:mt-28 flex flex-wrap items-end justify-between gap-6">
          <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[1] text-[2.3rem] sm:text-5xl">{pageCopy('text02', "More ")}<span className="italic font-medium text-[#904528]">{pageCopy('text03', "kisse")}</span>
            <span className="text-[#D48D3B]">.</span>
          </h2>
          <Link to="/stories#all-stories" className="group inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.24em] uppercase text-[#221C19] hover:text-[#904528] transition-colors">{pageCopy('text04', "All stories")}<span className="grid place-items-center w-9 h-9 rounded-full border border-[#221C19]/20 transition-all group-hover:bg-[#904528] group-hover:border-[#904528] group-hover:text-white">
              <Arrow />
            </span>
          </Link>
        </div>
        <div className="smo-grid mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 lg:gap-x-9 gap-y-14">
          {related.map((s) => (
            <StoryCard key={s.id} story={s} />
          ))}
        </div>
      </div>
    </section>
  )
}
