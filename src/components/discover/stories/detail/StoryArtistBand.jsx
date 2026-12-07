import { useSection } from '../../../../context/usePublicData.js'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../../animations'
import { canvasTextureStyle } from '../../../../constants/canvasTexture'

const Arrow = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

/**
 * Story article — "Meet the artist" band (canvas).
 * Large portrait with a curtain reveal and two small work photos tucked beside it;
 * name, quote, short bio, two numbers, then View profile / Commission a piece.
 */
export default function StoryArtistBand({ story }) {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-stories-story-artist-band')


  const sectionRef = useRef(null)
  const { artist, artistProfile: p = {} } = story

  useGSAP(
    () => {
      const st = { trigger: sectionRef.current, start: 'top 72%' }
      gsap.fromTo('.sab-portrait', { clipPath: 'inset(100% 0% 0% 0% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1.4, ease: 'power4.inOut', scrollTrigger: st })
      gsap.from('.sab-chip', { y: 50, rotate: (i) => (i ? 10 : -10), opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.12, delay: 0.6, scrollTrigger: st })
      gsap.from('.sab-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.1, scrollTrigger: st })
      gsap.from('.sab-fade', { y: 22, opacity: 0, duration: 0.8, stagger: 0.08, delay: 0.3, ease: 'power3.out', scrollTrigger: st })
    },
    { scope: sectionRef, dependencies: [story.id] }
  )

  if (!artist) return null
  const [first, ...rest] = artist.name.split(' ')
  const work = (p.work ?? []).slice(0, 2)
  const stats = [
    p.years && { value: p.years, label: 'Years practising' },
    p.works && { value: `${p.works}+`, label: 'Works made' },
  ].filter(Boolean)

  return (
    <section ref={sectionRef} className="w-full font-master-body py-20 sm:py-28 overflow-hidden" style={canvasTextureStyle}>
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-center">
        {/* Portrait */}
        <div className="lg:col-span-5 relative max-w-md w-[82%] sm:w-full mx-auto lg:mx-0">
          <Link to={`/artists/${artist.slug}`} className="sab-portrait group block aspect-[4/5] rounded-[28px] overflow-hidden bg-[#EDE7DC] shadow-[0_40px_80px_-36px_rgba(34,28,25,0.6)]">
            <img src={artist.portrait} alt={artist.name} loading="lazy" className="w-full h-full object-cover transition-transform duration-[1200ms] group-hover:scale-105" />
          </Link>
          {work.map((src, i) => (
            <span
              key={i}
              className={`sab-chip absolute w-[38%] aspect-square rounded-[18px] overflow-hidden border-[5px] border-[#FFFDF9] shadow-[0_20px_40px_-18px_rgba(34,28,25,0.55)] ${
                i === 0 ? '-right-[14%] top-[12%] rotate-[6deg]' : '-left-[10%] bottom-[8%] -rotate-[5deg]'
              }`}
              aria-hidden="true"
            >
              <img src={src} alt="" loading="lazy" className="w-full h-full object-cover" style={{ objectPosition: i ? '30% 60%' : '70% 40%' }} />
            </span>
          ))}
        </div>

        {/* Text */}
        <div className="lg:col-span-7 lg:pl-6">
          <div className="sab-fade flex items-center gap-4 mb-6">
            <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
            <span className="text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">{pageCopy('text01', "Meet the artist")}<span className="ml-2 normal-case tracking-normal italic font-master-heading font-medium text-[#6B615B] text-sm">— {artist.discipline}</span>
            </span>
          </div>

          <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[0.98] text-[3rem] sm:text-6xl lg:text-[4.6rem]">
            <span className="block overflow-hidden pb-[0.08em]">
              <span className="sab-line block">{first}</span>
            </span>
            {rest.length > 0 && (
              <span className="block overflow-hidden pb-[0.08em] pl-[0.8em]">
                <span className="sab-line block">
                  <span className="italic font-medium text-[#904528]">{rest.join(' ')}</span>
                  <span className="text-[#D48D3B]">.</span>
                </span>
              </span>
            )}
          </h2>

          <p className="sab-fade mt-3 text-[12px] font-semibold tracking-[0.2em] uppercase text-[#8C7F76]">{artist.location}</p>

          {p.quote && <p className="sab-fade mt-7 max-w-xl font-master-heading italic text-[1.35rem] sm:text-[1.6rem] leading-snug text-[#3A302B]">&ldquo;{p.quote}&rdquo;</p>}
          {p.bio && <p className="sab-fade mt-5 max-w-xl text-[15px] leading-relaxed text-[#5C534D]">{p.bio}</p>}

          {stats.length > 0 && (
            <dl className="sab-fade mt-8 flex items-center divide-x divide-[#221C19]/15">
              {stats.map((s, i) => (
                <div key={s.label} className={i === 0 ? 'pr-7' : 'px-7'}>
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="font-master-heading text-4xl text-[#1C1613]">{s.value}</dd>
                  <dd className="mt-1 text-[10px] font-semibold tracking-[0.2em] uppercase text-[#8C7F76]">{s.label}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="sab-fade mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link
              to={`/artists/${artist.slug}`}
              className="group inline-flex items-center gap-3 h-12 px-7 rounded-full bg-[#904528] text-white text-[13px] font-semibold tracking-wide shadow-[0_14px_28px_-14px_rgba(144,69,40,0.8)] hover:bg-[#7b381e] transition-colors"
            >{pageCopy('text02', "View ")}{first}{pageCopy('text03', "'s profile")}<span className="transition-transform duration-300 group-hover:translate-x-1">
                <Arrow />
              </span>
            </Link>
            <Link
              to="/enquire?topic=Commission%20a%20piece#enquiry-form"
              className="text-[13px] font-semibold text-[#221C19] underline decoration-[#D48D3B] decoration-2 underline-offset-[6px] hover:text-[#904528] transition-colors"
            >{pageCopy('text04', "Commission a piece")}</Link>
          </div>
        </div>
      </div>
    </section>
  )
}
