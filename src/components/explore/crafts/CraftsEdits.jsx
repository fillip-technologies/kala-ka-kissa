import { useSection } from '../../../context/usePublicData.js'
import { usePublicData } from '../../../context/usePublicData.js'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../animations'
import { canvasTextureStyle } from '../../../constants/canvasTexture'


// Bento placement for the four tiles on desktop: tall · small · small · wide
const LAYOUT = [
  'lg:col-span-2 lg:row-span-2',
  'lg:col-span-1 lg:row-span-1',
  'lg:col-span-1 lg:row-span-1',
  'lg:col-span-2 lg:row-span-1',
]

/**
 * Shop Crafts page — "Curated edits".
 * Four image tiles (gift / theme collections). Each opens the product grid filtered to that edit:
 * /crafts?edit=<key>#products.
 */
export default function CraftsEdits() {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-crafts-crafts-edits')


  // Live API records; the visual markup below is unchanged.
  const { CRAFT_EDITS } = usePublicData()


  const sectionRef = useRef(null)

  useGSAP(
    () => {
      const st = { trigger: sectionRef.current, start: 'top 75%' }
      gsap.from('.ce-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.ce-fade', { y: 22, opacity: 0, duration: 0.8, stagger: 0.08, delay: 0.2, ease: 'power3.out', scrollTrigger: st })
      gsap.fromTo(
        '.ce-tile',
        { clipPath: 'inset(100% 0% 0% 0% round 24px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 24px)', duration: 1.2, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '.ce-grid', start: 'top 80%' } }
      )
      gsap.from('.ce-tile img', { scale: 1.25, duration: 1.6, ease: 'power3.out', stagger: 0.12, scrollTrigger: { trigger: '.ce-grid', start: 'top 80%' } })
    },
    { scope: sectionRef }
  )

  return (
    <section ref={sectionRef} id="edits" className="relative w-full font-master-body py-20 sm:py-28" style={canvasTextureStyle}>
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        {/* Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end">
          <div className="lg:col-span-7">
            <div className="ce-fade flex items-center gap-4 mb-6">
              <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
              <span className="text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">{pageCopy('text01', "Curated edits")}<span className="ml-2 normal-case tracking-normal italic font-master-heading font-medium text-[#6B615B] text-sm">{pageCopy('text02', "— picked by us")}</span>
              </span>
            </div>
            <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[0.98] text-[2.6rem] sm:text-6xl lg:text-[4.2rem]">
              <span className="block overflow-hidden pb-[0.08em]">
                <span className="ce-line block">{pageCopy('text03', "Gifts that carry")}</span>
              </span>
              <span className="block overflow-hidden pb-[0.08em] pl-[0.6em]">
                <span className="ce-line block">
                  a <span className="italic font-medium text-[#904528]">{pageCopy('text04', "kissa")}</span>
                  <span className="text-[#D48D3B]">.</span>
                </span>
              </span>
            </h2>
          </div>
          <p className="ce-fade lg:col-span-5 lg:pb-3 max-w-md text-[15px] leading-relaxed text-[#5C534D]">{pageCopy('text05', "Not sure where to start? These small collections make choosing — and gifting — easy. Every piece comes gift-wrapped on request.")}</p>
        </div>

        {/* Bento */}
        <ul className="ce-grid mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-[260px_260px] gap-4 sm:gap-5">
          {CRAFT_EDITS.map((e, i) => (
            <li key={e.key} className={`${LAYOUT[i]} ${i === 0 ? 'sm:col-span-2' : ''}`}>
              <Link
                to={`/crafts?edit=${e.key}#products`}
                className="ce-tile group relative flex h-full min-h-[260px] rounded-3xl overflow-hidden bg-[#2A211C]"
              >
                <span className="absolute inset-0 overflow-hidden">
                  <img
                    src={e.image}
                    alt=""
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
                    style={{ objectPosition: e.crop.position, transform: `scale(${e.crop.zoom})`, transformOrigin: e.crop.origin }}
                    draggable="false"
                  />
                </span>
                <span className="absolute inset-0 bg-gradient-to-t from-[#1C1613]/85 via-[#1C1613]/25 to-transparent" />

                <span className="relative mt-auto w-full p-6 sm:p-7 text-white">
                  <span className="block text-[10.5px] font-semibold tracking-[0.22em] uppercase text-[#F0B877]">
                    {e.count ? `${e.count} ${e.count === 1 ? 'piece' : 'pieces'} · from ₹${e.from.toLocaleString('en-IN')}` : 'No pieces available'}
                  </span>
                  <span className={`mt-2 block font-master-heading leading-tight ${i === 0 ? 'text-3xl sm:text-[2.6rem]' : 'text-2xl sm:text-[1.75rem]'}`}>{e.title}</span>
                  <span className={`mt-2 text-[14px] leading-relaxed text-white/80 max-w-sm ${i === 0 ? 'block' : 'hidden sm:block'}`}>{e.blurb}</span>
                  <span className="mt-4 inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase">{pageCopy('text06', "Shop the edit")}<span className="grid place-items-center w-8 h-8 rounded-full border border-white/40 transition-all duration-300 group-hover:bg-[#904528] group-hover:border-[#904528] group-hover:translate-x-1">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
