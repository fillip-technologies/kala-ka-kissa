import { useSection } from '../../context/usePublicData.js'
import { useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../animations'



/**
 * Enquire page — "Good to know" FAQ.
 * Left: headline + framed image with parallax. Right: accordion (one open at a time).
 */
export default function EnquireFaq() {
  // Editable page content; markup, classes and animation stay below.
  const { copy: pageCopy } = useSection('page-enquire-enquire-faq')
  const { CONTACT } = useSection('contact-content').content
  const { ENQUIRE_FAQS, ENQUIRE_FAQ_IMAGE } = useSection('enquire-content').content


  const sectionRef = useRef(null)
  const [open, setOpen] = useState(0)

  useGSAP(
    () => {
      const st = { trigger: sectionRef.current, start: 'top 72%' }
      gsap.from('.fq-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.fq-fade', { y: 24, opacity: 0, duration: 0.9, stagger: 0.08, delay: 0.2, ease: 'power3.out', scrollTrigger: st })
      gsap.fromTo(
        '.fq-frame',
        { clipPath: 'inset(12% 12% 12% 12% round 28px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.fq-frame', start: 'top 85%' } }
      )
      gsap.fromTo(
        '.fq-frame img',
        { yPercent: -8 },
        { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.fq-frame', start: 'top bottom', end: 'bottom top', scrub: 0.6 } }
      )
      gsap.from('.fq-item', {
        x: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.fq-list', start: 'top 82%' },
      })
    },
    { scope: sectionRef }
  )

  return (
    <section ref={sectionRef} id="faq" className="relative w-full overflow-x-clip py-20 sm:py-28 md:py-32 bg-[#FFFDF9]">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
        {/* ============ Left ============ */}
        <div className="lg:col-span-5">
          <div className="fq-fade flex items-center gap-4 mb-6 sm:mb-8">
            <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
            <span className="text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">{pageCopy('text01', "FAQ")}<span className="ml-2 normal-case tracking-normal italic font-master-heading font-medium text-[#6B615B] text-sm">{pageCopy('text02', "— before you write")}</span>
            </span>
          </div>

          <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[0.98] text-[2.75rem] sm:text-6xl lg:text-[3.6rem]">
            <span className="block overflow-hidden pb-[0.08em]">
              <span className="fq-line block">{pageCopy('text03', "Good to")}</span>
            </span>
            <span className="block overflow-hidden pb-[0.08em] pl-[0.6em]">
              <span className="fq-line block">
                <span className="italic font-medium text-[#904528]">{pageCopy('text04', "know")}</span>
                <span className="text-[#D48D3B]">.</span>
              </span>
            </span>
          </h2>

          <div className="fq-frame relative mt-10 aspect-[4/3] lg:aspect-[5/4] overflow-hidden rounded-[28px] bg-[#EFE7DB]">
            <img
              src={ENQUIRE_FAQ_IMAGE.src}
              alt={ENQUIRE_FAQ_IMAGE.alt}
              className="absolute inset-0 w-full h-[116%] -top-[8%] object-cover"
              draggable="false"
            />
            <div className="absolute left-4 right-4 bottom-4 sm:left-5 sm:right-auto sm:bottom-5 rounded-2xl bg-[#FFFDF9]/95 px-5 py-4 shadow-[0_18px_40px_-22px_rgba(34,28,25,0.7)]">
              <p className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#9E948D]">{pageCopy('text05', "Still curious?")}</p>
              <a href={`tel:${CONTACT.phoneHref}`} className="mt-1 block font-master-heading text-xl text-[#1C1613] hover:text-[#904528] transition-colors">
                {CONTACT.phone}
              </a>
            </div>
          </div>
        </div>

        {/* ============ Accordion ============ */}
        <ul className="fq-list lg:col-span-7 lg:pt-24 border-t border-[#221C19]/12 lg:border-t-0">
          {ENQUIRE_FAQS.map((f, i) => {
            const isOpen = open === i
            return (
              <li key={f.q} className="fq-item border-b border-[#221C19]/12 lg:first:border-t">
                <h3>
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    aria-expanded={isOpen}
                    aria-controls={`fq-panel-${i}`}
                    id={`fq-btn-${i}`}
                    className="group w-full flex items-center gap-5 sm:gap-8 py-6 sm:py-7 text-left cursor-pointer"
                  >
                    <span className={`font-master-heading italic text-sm tabular-nums transition-colors ${isOpen ? 'text-[#904528]' : 'text-[#ADA29A]'}`}>
                      0{i + 1}
                    </span>
                    <span
                      className={`flex-1 font-master-heading text-xl sm:text-2xl leading-snug transition-colors ${
                        isOpen ? 'text-[#904528]' : 'text-[#1C1613] group-hover:text-[#904528]'
                      }`}
                    >
                      {f.q}
                    </span>
                    <span
                      className={`shrink-0 grid place-items-center w-10 h-10 rounded-full border transition-all duration-300 ${
                        isOpen ? 'bg-[#904528] border-[#904528] text-white rotate-45' : 'border-[#221C19]/20 text-[#221C19] group-hover:border-[#904528]'
                      }`}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                    </span>
                  </button>
                </h3>
                <div
                  id={`fq-panel-${i}`}
                  role="region"
                  aria-labelledby={`fq-btn-${i}`}
                  className={`grid transition-[grid-template-rows] duration-500 ease-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                >
                  <div className="overflow-hidden">
                    <p className="pb-7 pl-10 sm:pl-14 pr-14 max-w-2xl text-[15px] leading-relaxed text-[#5C534D]">{f.a}</p>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
