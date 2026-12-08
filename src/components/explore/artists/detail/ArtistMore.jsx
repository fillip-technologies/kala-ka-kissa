import { useSection } from '../../../../context/usePublicData.js'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../../animations'
import PaintingCard from '../../paintings/PaintingCard'
import ArtistCard from '../ArtistCard'

const SectionHead = ({ eyebrow, title, em, link }) => (
  <div className="flex flex-wrap items-end justify-between gap-6">
    <div>
      <div className="flex items-center gap-4 mb-5">
        <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
        <span className="text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">{eyebrow}</span>
      </div>
      <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[1] text-[2.3rem] sm:text-5xl">
        {title} <span className="italic font-medium text-[#904528]">{em}</span>
        <span className="text-[#D48D3B]">.</span>
      </h2>
    </div>
    {link}
  </div>
)

const ViewAll = ({ to, children }) => (
  <Link to={to} className="group inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.24em] uppercase text-[#221C19] hover:text-[#904528] transition-colors">
    {children}
    <span className="grid place-items-center w-9 h-9 rounded-full border border-[#221C19]/20 transition-all group-hover:bg-[#904528] group-hover:border-[#904528] group-hover:text-white">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </span>
  </Link>
)

/**
 * Artist profile — "Works for sale" (their paintings from the shop, if any) and "More artists".
 */
export default function ArtistMore({ artist, works, related }) {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-artists-artist-more')


  const sectionRef = useRef(null)
  const first = artist.name.split(' ')[0]

  useGSAP(
    () => {
      gsap.utils.toArray('.am-block').forEach((block) => {
        gsap.from(block.querySelectorAll('.am-item'), { y: 40, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: block, start: 'top 80%' } })
      })
    },
    { scope: sectionRef, dependencies: [artist.id] }
  )

  return (
    <section ref={sectionRef} className="w-full font-master-body bg-[#FFFDF9] py-20 sm:py-28">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 space-y-24">
        {works.length > 0 && (
          <div className="am-block">
            <SectionHead eyebrow="Works for sale" title={`Take home a`} em={first} link={<ViewAll to="/paintings#collection">{pageCopy('text01', "All paintings")}</ViewAll>} />
            <ul className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
              {works.slice(0, 4).map((p) => (
                <li key={p.id} className="am-item">
                  <PaintingCard art={{ ...p, ratio: '4 / 5' }} />
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="am-block">
          <SectionHead eyebrow="More artists" title="Other hands," em="other stories" link={<ViewAll to="/artists#directory">{pageCopy('text02', "All artists")}</ViewAll>} />
          <ul className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-x-5 sm:gap-x-7 gap-y-10">
            {related.map((a) => (
              <li key={a.id} className="am-item">
                <ArtistCard artist={a} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
