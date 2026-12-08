import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../animations'
import ArtworkCard from '../shop/ArtworkCard'
import { SHOP_TABS } from '../../data/artworks'
import { PAINTINGS } from '../../data/paintings'
import { CRAFT_CATEGORIES, CRAFT_PRODUCTS } from '../../data/crafts'
import { useSection } from '../../context/useSiteContent'

// Crafts from the Shop Crafts data, mapped to the card's shape (same ids → same cart items)
const CRAFT_ITEMS = CRAFT_PRODUCTS.filter((p) => p.stock > 0).map((p) => ({
  ...p,
  type: 'craft',
  category: CRAFT_CATEGORIES.find((c) => c.key === p.category)?.label ?? 'Crafts',
  medium: p.material,
  artist: p.maker,
}))
// One piece from each of four categories, so the teaser shows the range
const CRAFT_PICKS = ['pottery', 'wood', 'jewellery', 'textiles']
  .map((key) => CRAFT_ITEMS.find((p) => p.category === CRAFT_CATEGORIES.find((c) => c.key === key)?.label))
  .filter(Boolean)

/**
 * Homepage Section 5 — The Bazaar (Req. 2.1 Gallery + 2.2 Marketplace)
 * Tabbed teaser of featured paintings / crafts with Add to Cart & Buy Now.
 * Uses the same data as /paintings and /crafts, and links into those shops.
 */
export default function Bazaar() {
  const t = useSection('home-bazaar')
  const sectionRef = useRef(null)
  const gridRef = useRef(null)
  const hasRevealed = useRef(false)
  const [activeTab, setActiveTab] = useState(SHOP_TABS[0].key)

  // Navbar: "Paintings & Art Gallery" → paintings tab, "Art & Crafts Marketplace" → crafts tab
  useEffect(() => {
    const onHash = (e) => {
      if (e.detail === 'gallery') setActiveTab('painting')
      if (e.detail === 'marketplace') setActiveTab('craft')
    }
    window.addEventListener('kkk:hash', onHash)
    return () => window.removeEventListener('kkk:hash', onHash)
  }, [])

  const activeMeta = SHOP_TABS.find((t) => t.key === activeTab)
  const items = activeTab === 'craft' ? CRAFT_PICKS : PAINTINGS.filter((p) => p.featured).slice(0, 4)
  const shopUrl = activeTab === 'painting' ? '/paintings' : '/crafts'

  // ---- Heading reveal (once, on scroll) ----
  useGSAP(
    () => {
      const st = { trigger: sectionRef.current, start: 'top 72%' }
      gsap.from('.bz-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.bz-fade', { y: 20, opacity: 0, duration: 0.9, stagger: 0.1, delay: 0.3, scrollTrigger: st })
    },
    { scope: sectionRef }
  )

  // ---- Cards: scroll reveal first time, quick re-stagger on tab change ----
  useGSAP(
    () => {
      const cards = gridRef.current?.querySelectorAll('.bz-card, .bz-soon')
      if (!cards?.length) return

      if (!hasRevealed.current) {
        hasRevealed.current = true
        gsap.from(cards, {
          y: 70,
          opacity: 0,
          duration: 1,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: { trigger: gridRef.current, start: 'top 82%' },
        })
      } else {
        gsap.from(cards, { y: 30, opacity: 0, duration: 0.6, stagger: 0.07, ease: 'power2.out' })
      }
    },
    { scope: sectionRef, dependencies: [activeTab] }
  )

  return (
    <section id="gallery"
      ref={sectionRef}
      className="relative w-full bg-[#FFFDF9] text-[#221C19] py-20 sm:py-28 md:py-32 overflow-hidden"
    >
      {/* Decorative oversized word */}
      <span
        aria-hidden="true"
        className="pointer-events-none select-none absolute -top-6 sm:-top-10 right-[-2vw] font-master-heading italic text-[22vw] md:text-[16vw] leading-none text-[#904528]/[0.04]"
      >
        {t('text01', "Bazaar")}
      </span>

      <div className="relative w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        {/* ================= Header ================= */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-10 lg:gap-16 mb-12 sm:mb-16">
          <div className="max-w-xl">
            <div className="bz-fade flex items-center gap-4 mb-6 sm:mb-8">
              <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
              <span className="font-master-body text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">
                {t('text02', "The Bazaar")}
              </span>
              <span className="font-master-heading italic text-sm sm:text-base text-[#9C8F86]">
                {t('text03', "— Shop originals")}
              </span>
            </div>

            <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[0.98] text-[3rem] sm:text-6xl md:text-[clamp(3.5rem,5vw,5.25rem)]">
              <span className="block overflow-hidden pb-[0.08em]">
                <span className="bz-line block">{t('text04', "Art that finds")}</span>
              </span>
              <span className="block overflow-hidden pb-[0.08em] pl-[0.9em]">
                <span className="bz-line block">
                  a <span className="italic font-medium text-[#904528]">{t('text05', "home")}</span>
                  <span className="text-[#D48D3B]">.</span>
                </span>
              </span>
            </h2>

            <p className="bz-fade mt-6 sm:mt-8 max-w-md text-[#6B615B] text-sm sm:text-base md:text-[1.05rem] leading-relaxed font-master-body">
              {t('text06', "Original paintings and handmade crafts, bought directly from the hands that made them.")}
            </p>
          </div>

          {/* Tabs + view all */}
          <div className="bz-fade flex flex-col items-start lg:items-end gap-6">
            <div role="tablist" aria-label="Shop categories" className="flex items-center gap-1 p-1.5 rounded-full bg-[#F3EEE5] border border-[#E8E5DD]">
              {SHOP_TABS.map((tab) => {
                const isActive = tab.key === activeTab
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.key)}
                    className={`relative px-4 sm:px-5 h-10 rounded-full font-master-body text-xs sm:text-[13px] font-semibold tracking-wide transition-all duration-300 cursor-pointer ${
                      isActive
                        ? 'bg-[#221C19] text-white shadow-[0_6px_16px_-6px_rgba(34,28,25,0.5)]'
                        : 'text-[#6B615B] hover:text-[#221C19]'
                    }`}
                  >
                    {tab.label}
                    {tab.comingSoon && (
                      <span className={`ml-1.5 align-middle text-[9px] tracking-[0.15em] uppercase ${isActive ? 'text-[#D48D3B]' : 'text-[#B5ABA3]'}`}>
                        {t('text07', "Soon")}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            <Link
              to={shopUrl}
              className="group/link inline-flex items-center gap-3 font-master-body text-[11px] font-semibold tracking-[0.3em] uppercase text-[#221C19]"
            >
              {t('text08', "View the full collection")}
              <span className="flex items-center text-[#904528] transition-transform duration-300 group-hover/link:translate-x-1.5">
                <span className="w-8 h-px bg-current" />
                <svg width="8" height="10" viewBox="0 0 8 10" fill="currentColor" aria-hidden="true">
                  <path d="M0 0l8 5-8 5z" />
                </svg>
              </span>
            </Link>
          </div>
        </div>

        {/* ================= Grid ================= */}
        <div ref={gridRef} role="tabpanel">
          {activeMeta?.comingSoon ? (
            <div className="bz-soon relative rounded-[28px] border border-dashed border-[#D9D4C7] bg-[#F7F2EA] px-8 py-16 sm:py-24 text-center flex flex-col items-center">
              <span className="font-master-heading italic text-5xl sm:text-6xl text-[#904528]/80">{t('text09', "Prints")}</span>
              <p className="mt-4 max-w-md text-[#6B615B] font-master-body text-sm sm:text-base leading-relaxed">
                {t('text10', "Museum-quality prints of our artists' work are on their way — so every home can hold a kissa.")}
              </p>
              <Link
                to="/enquire?topic=Buying%20artwork#enquiry-form"
                className="mt-8 inline-flex items-center h-11 px-6 rounded-full bg-[#221C19] text-white text-xs font-semibold tracking-wide hover:bg-[#904528] transition-colors"
              >
                {t('text11', "Notify me when it launches")}
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-4 gap-x-6 sm:gap-x-8 gap-y-12">
              {items.map((art, idx) => (
                <ArtworkCard
                  key={art.id}
                  artwork={art}
                  // Gentle editorial offset on desktop: 2nd & 4th sit lower
                  className={idx % 2 === 1 ? 'lg:mt-14' : ''}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
