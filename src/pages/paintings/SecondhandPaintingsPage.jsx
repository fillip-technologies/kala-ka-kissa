import { Link } from 'react-router-dom'
import { PaintingsCollection, SecondhandHero } from '../../components/explore/paintings'
import { SECONDHAND_PAINTINGS } from '../../data/paintings'
import { useSection } from '../../context/useSiteContent'

// Default text for the shared collection grid (admin-editable as "page-paintings-secondhand-collection")
const COLLECTION_COPY = {
  text01: 'Pre-loved paintings',
  text02: ' pre-loved',
  text03: 'Loved once,',
  text04: 'ready to be ',
  text05: 'loved again',
  text06: 'Every piece here has had an owner before. Filter by style, search an artist or a place, and check the condition shown on each painting.',
  text07: 'Search pre-loved paintings',
  text08: 'Sort pre-loved paintings',
  text11: ' pre-loved paintings',
  text16: 'Nothing matches yet. Try another style or a different search.',
}

/**
 * Pre-loved Paintings page (/paintings/pre-loved) — Explore → Pre-loved Paintings.
 * Lists published paintings whose condition is pre-owned (USED_GOOD / USED_FAIR / RESTORED):
 * approved "Sell a secondhand artwork" requests, or paintings the admin marked as secondhand.
 */
export default function SecondhandPaintingsPage({ isHeroReady }) {
  const t = useSection('page-paintings-secondhand-empty')

  return (
    <main className="w-full">
      <SecondhandHero isReady={isHeroReady} />
      {SECONDHAND_PAINTINGS.length > 0 ? (
        <PaintingsCollection
          items={SECONDHAND_PAINTINGS}
          section="page-paintings-secondhand-collection"
          copy={COLLECTION_COPY}
          hideEmptyStyles
        />
      ) : (
        <section id="collection" className="w-full bg-[#FFFDF9] py-24 sm:py-28 scroll-mt-24">
          <div className="max-w-xl mx-auto px-6 text-center">
            <span className="mx-auto grid place-items-center w-28 h-32 border-[6px] border-[#D9CBB8] bg-[#FBF8F2] outline outline-1 outline-offset-4 outline-dashed outline-[#D9CBB8]">
              <span className="font-master-heading italic text-3xl text-[#D9CBB8]">?</span>
            </span>
            <h2 className="mt-8 font-master-heading text-3xl sm:text-4xl text-[#1C1613]">{t('text01', 'No pre-loved paintings yet.')}</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#6B615B]">
              {t('text02', 'Pre-loved pieces appear here once our team has reviewed them. Have a painting that needs a new home? List it with us.')}
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link to="/account?tab=submit" className="inline-flex items-center h-12 px-7 rounded-full bg-[#904528] text-white text-[13px] font-semibold hover:bg-[#7b381e] transition-colors">
                {t('text03', 'Sell your painting')}
              </Link>
              <Link to="/paintings" className="inline-flex items-center h-12 px-7 rounded-full border border-[#221C19]/20 text-[#221C19] text-[13px] font-semibold hover:border-[#221C19] transition-colors">
                {t('text04', 'See original paintings')}
              </Link>
            </div>
          </div>
        </section>
      )}
    </main>
  )
}
