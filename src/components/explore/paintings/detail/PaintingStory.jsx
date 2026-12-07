import { useSection } from '../../../../context/usePublicData.js'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../../animations'
import { canvasTextureStyle } from '../../../../constants/canvasTexture'

const initials = (name) =>
  name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')

/**
 * Painting detail — "The kissa behind it".
 * Left: a large close-up crop of the painting. Right: artist card + the story.
 */
export default function PaintingStory({ art }) {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-paintings-painting-story')


  const sectionRef = useRef(null)

  useGSAP(
    () => {
      const st = { trigger: sectionRef.current, start: 'top 72%' }
      gsap.fromTo(
        '.ps-crop',
        { clipPath: 'inset(0% 0% 100% 0% round 28px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: st }
      )
      gsap.from('.ps-crop img', { scale: 1.3, duration: 1.8, ease: 'power3.out', scrollTrigger: st })
      gsap.from('.ps-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.ps-fade', { y: 22, opacity: 0, duration: 0.8, stagger: 0.08, delay: 0.25, ease: 'power3.out', scrollTrigger: st })
    },
    { scope: sectionRef, dependencies: [art.id] }
  )

  return (
    <section ref={sectionRef} className="relative w-full py-20 sm:py-28" style={canvasTextureStyle}>
      <div className="max-w-7xl mx-auto px-5 sm:px-10 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Close-up */}
        <div className="lg:col-span-5">
          <div className="ps-crop relative aspect-[4/5] rounded-3xl overflow-hidden bg-[#EDE7DC]">
            <img
              src={art.image}
              alt={`Close-up of ${art.title}`}
              className="absolute inset-0 w-full h-full object-cover"
              style={{ objectPosition: art.imagePosition, transform: 'scale(1.6)', transformOrigin: '40% 45%' }}
              draggable="false"
            />
          </div>
        </div>

        {/* Story */}
        <div className="lg:col-span-7">
          <div className="ps-fade flex items-center gap-4 mb-6">
            <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
            <span className="text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">{pageCopy('text01', "The Artist")}<span className="ml-2 normal-case tracking-normal italic font-master-heading font-medium text-[#6B615B] text-sm">{pageCopy('text02', "— the kissa behind it")}</span>
            </span>
          </div>

          <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[0.98] text-[2.5rem] sm:text-6xl lg:text-[3.8rem]">
            <span className="block overflow-hidden pb-[0.08em]">
              <span className="ps-line block">{pageCopy('text03', "Made by hand,")}</span>
            </span>
            <span className="block overflow-hidden pb-[0.08em] pl-[0.6em]">
              <span className="ps-line block">{pageCopy('text04', "not by ")}<span className="italic font-medium text-[#904528]">{pageCopy('text05', "machine")}</span>
                <span className="text-[#D48D3B]">.</span>
              </span>
            </span>
          </h2>

          <div className="ps-fade mt-8 flex items-center gap-4 p-4 rounded-2xl bg-[#FFFDF9]/85 border border-[#E8DDCF] w-fit pr-6">
            <span className="grid place-items-center w-14 h-14 rounded-full bg-[#904528] text-white font-master-heading italic text-xl">
              {initials(art.artist.name)}
            </span>
            <span>
              <span className="block font-master-heading text-xl text-[#1C1613]">{art.artist.name}</span>
              <span className="block text-[13px] text-[#6B615B]">
                {art.category}{pageCopy('text06', " artist · ")}{art.artist.location}
              </span>
            </span>
          </div>

          <p className="ps-fade mt-6 max-w-xl text-[15px] sm:text-base leading-relaxed text-[#5C534D]">{art.story}</p>

          <div className="ps-fade mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              to={`/paintings?style=${encodeURIComponent(art.category)}#collection`}
              className="group inline-flex items-center gap-3 h-12 px-6 rounded-full bg-[#221C19] text-white text-[13px] font-semibold hover:bg-[#904528] transition-colors"
            >{pageCopy('text07', "More ")}{art.category}{pageCopy('text08', " paintings")}<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
            <Link
              to="/enquire?topic=Commission%20a%20piece#enquiry-form"
              className="text-[13px] font-semibold text-[#221C19] underline decoration-[#D48D3B] decoration-2 underline-offset-[6px] hover:text-[#904528] transition-colors"
            >{pageCopy('text09', "Commission ")}{art.artist.name.split(' ')[0]}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
