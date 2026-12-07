import { useSection } from '../../context/usePublicData.js'
import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../animations'
import { canvasTextureStyle } from '../../constants/canvasTexture'

export default function StoryStatement() {
  const { content } = useSection('home-story-statement')

  const sectionRef = useRef(null)
  const textContainerRef = useRef(null)

  // Pure statement tokens for scroll-driven darkening reveal
  const statementWords = content.statementWords || [
    { text: 'Kala', space: true },
    { text: 'is', space: true },
    { text: 'not', space: true },
    { text: 'what', space: true },
    { text: 'we', space: true },
    { text: 'make.', space: true },
    { text: 'It', space: true },
    { text: 'is', space: true },
    { text: 'who', space: true },
    { text: 'we', space: true },
    { text: 'are', space: true },
    { text: '—', space: true },
    { text: 'the', space: true },
    { text: 'story', space: true },
    { text: 'every', space: true },
    { text: 'artist', space: true },
    { text: 'leaves', space: true },
    { text: 'behind', space: true },
    { text: 'for', space: true },
    { text: 'the', space: true },
    { text: 'world', space: true },
    { text: 'to', space: true },
    { text: 'feel.', space: false },
  ]

  useGSAP(
    () => {
      const words = textContainerRef.current?.querySelectorAll('.statement-word')
      if (!words || words.length === 0) return

      // Smooth scroll-driven darkening: starts immediately when section enters view; no pinning
      gsap.fromTo(
        words,
        {
          color: '#C6C1B9',
          opacity: 0.22,
        },
        {
          color: '#111111',
          opacity: 1,
          stagger: 0.08,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 85%', // Starts the darkening animation right when this section enters the screen
            end: 'center 45%', // Smoothly completes as the text scrolls through the upper-center
            scrub: 0.5,
          },
        }
      )
    },
    { scope: sectionRef }
  )

  return (
    <section id="about"
      ref={sectionRef}
      className="relative w-full py-20 sm:py-28 md:py-36 px-6 sm:px-12 md:px-16 lg:px-24 overflow-hidden select-none"
      style={canvasTextureStyle}
    >
      <div className="max-w-6xl xl:max-w-7xl mx-auto flex flex-col items-start text-left w-full">
        {/* Grand Editorial Statement in Master Playfair Display */}
        <p
          ref={textContainerRef}
          className="font-master-heading font-medium text-4xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-[5.5rem] 2xl:text-[6.25rem] leading-[1.14] sm:leading-[1.08] tracking-tight"
        >
          {statementWords.map((item, idx) => (
            <span
              key={idx}
              className="statement-word inline-block will-change-[color,opacity]"
              style={{ color: '#C6C1B9', opacity: 0.22 }}
            >
              {item.text}
              {item.space && <span className="inline-block">&nbsp;</span>}
            </span>
          ))}
        </p>
      </div>
    </section>
  )
}
