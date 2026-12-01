import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../animations'
import logoImg from '../../assets/logo.png'
import canvasBg from '../../assets/canvas.png'

export default function Preloader({ onStartExit, onComplete }) {
  const containerRef = useRef(null)
  const circle1Ref = useRef(null)
  const circle2Ref = useRef(null)
  const circle3Ref = useRef(null)
  const logoRef = useRef(null)

  useGSAP(
    () => {
      // 1. Continuous smooth rotation for the 3 concentric rings
      gsap.to(circle1Ref.current, {
        rotation: 360,
        duration: 16,
        repeat: -1,
        ease: 'none',
      })

      gsap.to(circle2Ref.current, {
        rotation: -360,
        duration: 12,
        repeat: -1,
        ease: 'none',
      })

      gsap.to(circle3Ref.current, {
        scale: 1.05,
        opacity: 0.6,
        duration: 1.5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })

      // 2. Snappy master intro sequence (~1.3s total)
      const tl = gsap.timeline({
        onComplete: () => {
          if (onComplete) onComplete()
        },
      })

      gsap.set(containerRef.current, { yPercent: 0 })

      // Fast entrance: logo & rings appear together
      tl.from(logoRef.current, {
        scale: 0.8,
        opacity: 0,
        duration: 0.5,
        ease: 'power3.out',
      })
        .from(
          [circle1Ref.current, circle2Ref.current, circle3Ref.current],
          {
            scale: 0.6,
            opacity: 0,
            duration: 0.45,
            ease: 'power2.out',
            stagger: 0.05,
          },
          '-=0.4'
        )
        // Brief pause to register the logo
        .to({}, { duration: 0.35 })
        // Fast lift & curtain sweep directly into the site
        .to(logoRef.current, {
          y: -20,
          opacity: 0,
          scale: 0.95,
          duration: 0.3,
          ease: 'power2.in',
        })
        .to(
          [circle1Ref.current, circle2Ref.current, circle3Ref.current],
          {
            scale: 1.1,
            opacity: 0,
            duration: 0.25,
            ease: 'power2.in',
          },
          '-=0.25'
        )
        // Swift down-to-up curtain slide reveal
        .to(
          containerRef.current,
          {
            yPercent: -100,
            duration: 0.65,
            ease: 'power4.inOut',
            onStart: () => {
              if (onStartExit) onStartExit()
            },
          },
          '-=0.15'
        )
    },
    { scope: containerRef }
  )

  // z-[100] keeps the preloader above the fixed navbar (z-50)
  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[100] flex items-center justify-center select-none overflow-hidden bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage: `url(${canvasBg})`,
        willChange: 'transform',
      }}
    >
      {/* Center animation container */}
      <div className="relative flex items-center justify-center w-[300px] h-[300px] sm:w-[420px] sm:h-[420px]">
        {/* Circle 1: Outer delicate thin dashed ring matching logo terracotta */}
        <div
          ref={circle1Ref}
          className="absolute inset-0 rounded-full border border-dashed border-[#904528]/25 pointer-events-none"
        />

        {/* Circle 2: Middle fine dotted ring */}
        <div
          ref={circle2Ref}
          className="absolute inset-6 sm:inset-8 rounded-full border border-dotted border-[#904528]/20 pointer-events-none"
        />

        {/* Circle 3: Inner framing ring */}
        <div
          ref={circle3Ref}
          className="absolute inset-12 sm:inset-16 rounded-full border border-[#904528]/15 pointer-events-none"
        />

        {/* Center: ORIGINAL UNCHANGED LOGO */}
        <div
          ref={logoRef}
          className="relative z-10 w-52 h-52 sm:w-64 sm:h-64 flex items-center justify-center"
        >
          <img
            src={logoImg}
            alt="Kala Ka Kissa"
            className="w-full h-full object-contain select-none"
          />
        </div>
      </div>
    </div>
  )
}
