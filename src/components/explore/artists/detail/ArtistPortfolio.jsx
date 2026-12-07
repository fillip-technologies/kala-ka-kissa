import { useSection } from '../../../../context/usePublicData.js'
import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../../animations'
import { canvasTextureStyle } from '../../../../constants/canvasTexture'

/**
 * Artist profile — portfolio grid + achievements.
 */
export default function ArtistPortfolio({ artist }) {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-artists-artist-portfolio')


  const sectionRef = useRef(null)

  useGSAP(
    () => {
      const st = { trigger: sectionRef.current, start: 'top 75%' }
      gsap.from('.ap-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.ap-item', { y: 40, opacity: 0, duration: 0.8, stagger: 0.07, ease: 'power3.out', scrollTrigger: { trigger: '.ap-grid', start: 'top 85%' } })
      gsap.from('.ap-ach', { y: 20, opacity: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: '.ap-achs', start: 'top 88%' } })
    },
    { scope: sectionRef, dependencies: [artist.id] }
  )

  return (
    <section ref={sectionRef} className="w-full font-master-body py-20 sm:py-28" style={canvasTextureStyle}>
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        <div className="flex items-center gap-4 mb-6">
          <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
          <span className="text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">{pageCopy('text01', "Portfolio")}<span className="ml-2 normal-case tracking-normal italic font-master-heading font-medium text-[#6B615B] text-sm">{pageCopy('text02', "— selected work")}</span>
          </span>
        </div>
        <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[0.98] text-[2.5rem] sm:text-6xl">
          <span className="block overflow-hidden pb-[0.08em]">
            <span className="ap-line block">{pageCopy('text03', "From ")}{artist.name.split(' ')[0]}{pageCopy('text04', "'s ")}<span className="italic font-medium text-[#904528]">{pageCopy('text05', "hands")}</span>
              <span className="text-[#D48D3B]">.</span>
            </span>
          </span>
        </h2>

        <ul className="ap-grid mt-12 grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {artist.portfolio.map((p, i) => (
            <li key={i} className={`ap-item group overflow-hidden rounded-2xl bg-[#EDE7DC] ${i === 0 ? 'col-span-2 lg:col-span-1 lg:row-span-2' : ''}`}>
              <div className={`relative w-full overflow-hidden ${i === 0 ? 'aspect-[4/5] lg:aspect-auto lg:h-full' : 'aspect-square'}`}>
                <img
                  src={p.src}
                  alt={`Work by ${artist.name}`}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                  style={{ objectPosition: p.position, transform: `scale(${p.zoom})`, transformOrigin: p.position }}
                  draggable="false"
                />
              </div>
            </li>
          ))}
        </ul>

        {/* Achievements */}
        <div className="ap-achs mt-20 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <h3 className="lg:col-span-4 font-master-heading text-3xl sm:text-4xl text-[#1C1613]">{pageCopy('text06', "Achievements")}<span className="text-[#D48D3B]">.</span>
          </h3>
          <ul className="lg:col-span-8 border-t border-[#221C19]/15">
            {artist.achievements.map((a) => {
              const [title, year] = a.split(/,\s*(?=\d{4}$)|\s+—\s+(?=\d{4}$)/)
              return (
                <li key={a} className="ap-ach flex items-baseline justify-between gap-6 py-5 border-b border-[#221C19]/15">
                  <span className="text-[15px] sm:text-base text-[#221C19]">{title}</span>
                  {year && <span className="font-master-heading italic text-lg text-[#904528]">{year}</span>}
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
