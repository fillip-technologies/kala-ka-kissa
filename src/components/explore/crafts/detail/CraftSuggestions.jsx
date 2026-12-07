import { useSection } from '../../../../context/usePublicData.js'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../../animations'
import { canvasTextureStyle } from '../../../../constants/canvasTexture'
import CraftCard from '../CraftCard'

/**
 * Craft product page — "You may also like" (same category first; see getRelatedCrafts).
 */
export default function CraftSuggestions({ product, items }) {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-crafts-craft-suggestions')


  const sectionRef = useRef(null)

  useGSAP(
    () => {
      const st = { trigger: sectionRef.current, start: 'top 75%' }
      gsap.from('.cs-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.cs-item', { y: 40, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: '.cs-grid', start: 'top 85%' } })
    },
    { scope: sectionRef, dependencies: [product.id] }
  )

  if (!items.length) return null

  return (
    <section ref={sectionRef} className="w-full font-master-body py-20 sm:py-28" style={canvasTextureStyle}>
      <div className="max-w-7xl mx-auto px-5 sm:px-10 lg:px-16">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-4 mb-5">
              <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
              <span className="text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">{pageCopy('text01', "You may also like")}</span>
            </div>
            <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[1] text-[2.4rem] sm:text-5xl">
              <span className="block overflow-hidden pb-[0.08em]">
                <span className="cs-line block">{pageCopy('text02', "More from the ")}<span className="italic font-medium text-[#904528]">{pageCopy('text03', "workshop")}</span>
                  <span className="text-[#D48D3B]">.</span>
                </span>
              </span>
            </h2>
          </div>
          <Link
            to="/crafts#products"
            className="group inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.24em] uppercase text-[#221C19] hover:text-[#904528] transition-colors"
          >{pageCopy('text04', "All crafts")}<span className="grid place-items-center w-9 h-9 rounded-full border border-[#221C19]/20 transition-all group-hover:bg-[#904528] group-hover:border-[#904528] group-hover:text-white">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
          </Link>
        </div>

        <ul className="cs-grid mt-12 grid grid-cols-2 lg:grid-cols-4 gap-x-5 sm:gap-x-6 gap-y-10">
          {items.map((p) => (
            <li key={p.id} className="cs-item">
              <CraftCard product={p} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
