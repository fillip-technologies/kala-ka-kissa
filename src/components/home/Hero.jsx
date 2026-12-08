import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../animations'
import heroImg from '../../assets/hero.png'
import { useBanners } from '../../context/useSiteContent'

// Built-in text, used until the admin banner loads (or if the backend is down).
const FALLBACK = {
  tagline: '— हर कलाकार का हिस्सा —',
  title: 'kala ka',
  accent: 'kissa',
  subtitle: 'The story behind every creation',
  image: heroImg,
}
const pick = (value, fallback) => (typeof value === 'string' && value.trim() ? value : fallback)

export default function Hero({ isReady = true }) {
  const containerRef = useRef(null)
  const bgImageRef = useRef(null)
  // Hero text comes from Admin → Homepage Management → Homepage Banners (first active banner).
  const { banners, ready: contentReady } = useBanners()
  const banner = banners[0] || {}
  const hero = {
    tagline: pick(banner.tagline, FALLBACK.tagline),
    title: pick(banner.title, FALLBACK.title),
    accent: pick(banner.accent, FALLBACK.accent),
    subtitle: pick(banner.subtitle, FALLBACK.subtitle),
    image: pick(banner.image, FALLBACK.image),
  }

  useGSAP(
    () => {
      // Wait for admin content too, so the built-in title never flashes before the real one.
      if (!isReady || !contentReady) return

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

      // 1. Photo Cinematic Zoom-In: starts scaled up at 1.15 and smoothly zooms into 1.0
      tl.fromTo(
        bgImageRef.current,
        { scale: 1.16, opacity: 0.8 },
        { scale: 1.0, opacity: 1, duration: 1.8, ease: 'power2.out' }
      )
        // 2. Tagline slide and reveal
        .from(
          '.hero-tagline',
          {
            y: -25,
            opacity: 0,
            duration: 0.8,
            ease: 'power3.out',
          },
          '-=1.4'
        )
        // 3. "kala ka" rises smoothly from masked overflow
        .from(
          '.hero-line-1',
          {
            yPercent: 115,
            rotateZ: 1.5,
            duration: 1.1,
            ease: 'power4.out',
          },
          '-=1.2'
        )
        // 4. "kissa" rises with dramatic italic sweep
        .from(
          '.hero-line-2',
          {
            yPercent: 115,
            rotateZ: -1.5,
            duration: 1.15,
            ease: 'power4.out',
          },
          '-=0.9'
        )
        // 5. Subtitle reveal with expanded letter-spacing
        .from(
          '.hero-subtitle',
          {
            y: 20,
            opacity: 0,
            duration: 0.85,
            ease: 'power3.out',
          },
          '-=0.7'
        )
    },
    { dependencies: [isReady, contentReady], scope: containerRef }
  )

  return (
    <section
      ref={containerRef}
      className="relative w-full min-h-[100svh] overflow-hidden flex flex-col justify-end md:justify-center items-start px-6 sm:px-12 md:px-16 lg:px-24 pb-14 sm:pb-16 md:pb-0 select-none"
    >
      {/* Background Hero Image with GPU-accelerated Zoom-In & Responsive Positioning */}
      <div
        ref={bgImageRef}
        className="absolute inset-0 w-full h-full bg-cover bg-no-repeat hero-bg-responsive pointer-events-none"
        style={{
          backgroundImage: `url(${hero.image})`,
          willChange: 'transform',
        }}
      />

      {/* Mobile Readability Canvas Gradient: softly fades into the warm background so text is 100% crisp */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#FAF7F2] via-[#FAF7F2]/55 via-45% to-transparent md:hidden pointer-events-none" />

      {/* LEFT / BOTTOM SIDE: Animated Typography Block */}
      <div
        className="relative z-10 flex flex-col items-start text-left max-w-xl lg:max-w-2xl pt-20 sm:pt-28 md:pt-24"
        style={{ visibility: contentReady ? 'visible' : 'hidden' }}
      >
        {/* Top Tagline with authentic connected Devanagari */}
        <span className="hero-tagline font-devanagari text-xs sm:text-sm md:text-base font-semibold text-[#904528] mb-1.5 sm:mb-3">
          {hero.tagline}
        </span>

        {/* Master Heading with Overflow Hidden Masking for smooth rise */}
        <h1 className="hero-title flex flex-col font-master-heading leading-[0.9] tracking-tight">
          <div className="overflow-hidden py-1">
            <span className="hero-line-1 inline-block text-[3.25rem] sm:text-7xl md:text-8xl lg:text-9xl font-extrabold text-[#1C1613] lowercase">
              {hero.title}
            </span>
          </div>
          <div className="overflow-hidden py-1 -mt-1 sm:-mt-2 md:-mt-3">
            <span className="hero-line-2 inline-block text-[3.25rem] sm:text-7xl md:text-8xl lg:text-9xl font-bold italic text-[#904528] lowercase">
              {hero.accent}
            </span>
          </div>
        </h1>

        {/* Bottom Subtitle */}
        <p className="hero-subtitle mt-4 sm:mt-6 md:mt-8 font-master-body text-[10px] sm:text-xs md:text-sm font-semibold tracking-[0.22em] sm:tracking-[0.3em] uppercase text-[#6B615B]">
          {hero.subtitle}
        </p>
      </div>
    </section>
  )
}
