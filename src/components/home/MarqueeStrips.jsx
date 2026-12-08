import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../animations'
import logoImg from '../../assets/logo.png'
import { useSection } from '../../context/useSiteContent'

export default function MarqueeStrips() {
  const t = useSection('home-marquee-strips')
  const containerRef = useRef(null)
  const track1Ref = useRef(null)
  const track2Ref = useRef(null)

  const englishCrafts = [
    { text: 'Photography', italic: true },
    { text: 'Craft', italic: false },
    { text: 'Painting', italic: true },
    { text: 'Dance', italic: false },
    { text: 'Music', italic: true },
    { text: 'Pottery', italic: false },
    { text: 'Sculpture', italic: true },
    { text: 'Theatre', italic: false },
    { text: 'Cinema', italic: true },
    { text: 'Literature', italic: false },
  ]

  const hindiCrafts = [
    { text: 'संगीत', italic: false },
    { text: 'मृद्भांड', italic: false },
    { text: 'रंगमंच', italic: false },
    { text: 'सिनेमा', italic: true },
    { text: 'कविता', italic: false },
    { text: 'छायाचित्र', italic: true },
    { text: 'नृत्य', italic: false },
    { text: 'चित्रकला', italic: true },
    { text: 'शिल्पकला', italic: false },
    { text: 'हस्तशिल्प', italic: true },
  ]

  // Triple arrays for seamless infinite ribbon loop
  const english = t('englishCrafts', englishCrafts)
  const hindi = t('hindiCrafts', hindiCrafts)
  const row1Items = [...english, ...english, ...english]
  const row2Items = [...hindi, ...hindi, ...hindi]

  useGSAP(
    () => {
      // Row 1 (English, Up Side): Moves Left smoothly at relaxed luxury speed
      gsap.to(track1Ref.current, {
        xPercent: -50,
        duration: 54,
        repeat: -1,
        ease: 'none',
      })

      // Row 2 (Hindi, Down Side): Moves Right smoothly at relaxed luxury speed
      gsap.fromTo(
        track2Ref.current,
        { xPercent: -50 },
        {
          xPercent: 0,
          duration: 50,
          repeat: -1,
          ease: 'none',
        }
      )
    },
    { scope: containerRef }
  )

  return (
    <section
      ref={containerRef}
      className="relative w-full bg-white py-16 sm:py-24 overflow-hidden select-none"
    >
      <div className="relative w-full flex flex-col justify-center items-center py-12 sm:py-16">
        {/* ========================================================
            STRIP 1: ENGLISH - CLEARLY ON THE UP SIDE & LAYERED ON TOP (z-20)
            Master Terracotta (#904528) with subtle silk ribbon depth
           ======================================================== */}
        <div className="relative z-20 w-[115%] -rotate-[1.8deg] sm:-rotate-[2.2deg] -translate-y-4 sm:-translate-y-6 bg-[#904528] py-3.5 sm:py-4.5 shadow-[0_14px_30px_-6px_rgba(0,0,0,0.35)] flex overflow-hidden border-t border-white/20 border-b border-[#6e2f18]">
          <div
            ref={track1Ref}
            className="flex items-center gap-7 sm:gap-11 shrink-0 whitespace-nowrap will-change-transform"
          >
            {row1Items.map((item, idx) => (
              <div key={idx} className="flex items-center gap-7 sm:gap-11 shrink-0">
                {/* Circular Logo Medallion */}
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#FAF7F2] p-1 shadow-md border border-[#904528]/20 flex items-center justify-center shrink-0">
                  <img
                    src={logoImg}
                    alt="Kala Ka Kissa"
                    className="w-full h-full object-contain select-none"
                  />
                </div>

                {/* Craft Text in Playfair Display (Master Heading Font) */}
                <span
                  className={`text-white text-xl sm:text-2xl md:text-3xl font-master-heading tracking-wide ${
                    item.italic ? 'italic font-normal' : 'font-semibold'
                  }`}
                >
                  {item.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ========================================================
            STRIP 2: HINDI - CLEARLY ON THE DOWN SIDE & LAYERED UNDER (z-10)
            Warm Ochre (#D48D3B) with high-contrast espresso Devanagari typography
           ======================================================== */}
        <div className="relative z-10 w-[115%] rotate-[0.6deg] sm:rotate-[0.8deg] translate-y-3 sm:translate-y-5 bg-[#D48D3B] py-3.5 sm:py-4.5 shadow-[0_8px_20px_-4px_rgba(0,0,0,0.2)] flex overflow-hidden border-t border-amber-200/30 border-b border-[#a8651c]">
          <div
            ref={track2Ref}
            className="flex items-center gap-7 sm:gap-11 shrink-0 whitespace-nowrap will-change-transform"
          >
            {row2Items.map((item, idx) => (
              <div key={idx} className="flex items-center gap-7 sm:gap-11 shrink-0">
                {/* Circular Logo Medallion */}
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#FAF7F2] p-1 shadow-md border border-[#D48D3B]/30 flex items-center justify-center shrink-0">
                  <img
                    src={logoImg}
                    alt="Kala Ka Kissa"
                    className="w-full h-full object-contain select-none"
                  />
                </div>

                {/* Craft Text in Noto Serif Devanagari (Master Font, Zero Tracking) */}
                <span
                  className={`text-[#221107] text-xl sm:text-2xl md:text-3xl font-devanagari tracking-normal ${
                    item.italic ? 'italic font-medium' : 'font-bold'
                  }`}
                >
                  {item.text}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
