import { useSection } from '../../../../context/usePublicData.js'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../../animations'
import PaintingCard from '../PaintingCard'

/**
 * Painting detail — "You may also like".
 * Suggestions are ranked in data/paintings.js → getSuggestions (same style, same artist, similar price).
 * Desktop: 4-up grid. Mobile: swipeable row.
 */
export default function PaintingSuggestions({ art, items }) {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-paintings-painting-suggestions')


  const sectionRef = useRef(null)

  useGSAP(
    () => {
      const st = { trigger: sectionRef.current, start: 'top 75%' }
      gsap.from('.sg-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.sg-fade', { y: 20, opacity: 0, duration: 0.8, delay: 0.2, ease: 'power3.out', scrollTrigger: st })
      gsap.from('.sg-card', { y: 60, opacity: 0, duration: 1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.sg-grid', start: 'top 85%' } })
    },
    { scope: sectionRef, dependencies: [art.id] }
  )

  if (!items.length) return null

  return (
    <section ref={sectionRef} className="relative w-full bg-[#FFFDF9] py-20 sm:py-28">
      <div className="max-w-7xl mx-auto px-5 sm:px-10 lg:px-16">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="sg-fade flex items-center gap-4 mb-6">
              <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
              <span className="text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">{pageCopy('text01', "You may also like")}<span className="ml-2 normal-case tracking-normal italic font-master-heading font-medium text-[#6B615B] text-sm">{pageCopy('text02', "— picked for you")}</span>
              </span>
            </div>
            <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[0.98] text-[2.5rem] sm:text-6xl lg:text-[3.8rem]">
              <span className="block overflow-hidden pb-[0.08em]">
                <span className="sg-line block">{pageCopy('text03', "More walls worth")}</span>
              </span>
              <span className="block overflow-hidden pb-[0.08em] pl-[0.6em]">
                <span className="sg-line block">
                  <span className="italic font-medium text-[#904528]">{pageCopy('text04', "dressing")}</span>
                  <span className="text-[#D48D3B]">.</span>
                </span>
              </span>
            </h2>
          </div>
          <Link
            to="/paintings#collection"
            className="sg-fade group inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.24em] uppercase text-[#221C19] hover:text-[#904528] transition-colors"
          >{pageCopy('text05', "View all paintings")}<span className="grid place-items-center w-9 h-9 rounded-full border border-[#221C19]/20 transition-all group-hover:bg-[#904528] group-hover:border-[#904528] group-hover:text-white">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
          </Link>
        </div>

        <ul className="sg-grid mt-12 flex lg:grid lg:grid-cols-4 gap-5 lg:gap-7 overflow-x-auto lg:overflow-visible snap-x snap-mandatory -mx-5 px-5 sm:-mx-10 sm:px-10 lg:mx-0 lg:px-0 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {items.map((p) => (
            <li key={p.id} className="sg-card shrink-0 w-[72vw] max-w-[300px] sm:w-[280px] lg:w-auto lg:max-w-none snap-start">
              <PaintingCard art={p} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
