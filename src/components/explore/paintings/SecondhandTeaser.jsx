import { Link } from 'react-router-dom'
import { SECONDHAND_PAINTINGS } from '../../../data/paintings'
import { useSection } from '../../../context/useSiteContent'

/**
 * Strip at the end of /paintings pointing to the Pre-loved Paintings page.
 * Text is admin-editable as page section "page-paintings-secondhand-teaser".
 */
export default function SecondhandTeaser() {
  const t = useSection('page-paintings-secondhand-teaser')
  const count = SECONDHAND_PAINTINGS.length
  const thumbs = SECONDHAND_PAINTINGS.slice(0, 3)

  return (
    <section className="w-full bg-[#FFFDF9] pb-24 sm:pb-28">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        <div className="relative overflow-hidden rounded-[28px] bg-[#2F5D50] text-white px-7 sm:px-12 py-10 sm:py-12 flex flex-col lg:flex-row lg:items-center gap-8 lg:gap-12">
          {thumbs.length > 0 && (
            <div className="flex -space-x-6 shrink-0" aria-hidden="true">
              {thumbs.map((p, i) => (
                <span key={p.id} className={`block w-20 h-24 sm:w-24 sm:h-28 bg-[#FFFDF9] p-1.5 shadow-xl ${i % 2 ? 'rotate-[5deg]' : '-rotate-[4deg]'}`}>
                  <img src={p.image} alt="" style={{ objectPosition: p.imagePosition }} className="w-full h-full object-cover" loading="lazy" />
                </span>
              ))}
            </div>
          )}
          <div className="flex-1">
            <p className="text-[11px] font-semibold tracking-[0.28em] uppercase text-white/70">
              {t('text01', 'Pre-loved paintings')}
              {count > 0 && <span className="ml-2 normal-case tracking-normal italic font-master-heading text-sm text-white/80">— {count} {t('text02', 'available now')}</span>}
            </p>
            <h2 className="mt-3 font-master-heading text-3xl sm:text-4xl leading-tight">
              {t('text03', 'Looking for a painting with a past?')}
            </h2>
            <p className="mt-2 max-w-xl text-[14px] sm:text-[15px] leading-relaxed text-white/80">
              {t('text04', 'Pre-loved pieces from collectors, reviewed by our team — or list a painting of your own.')}
            </p>
          </div>
          <Link
            to="/paintings/pre-loved"
            className="shrink-0 inline-flex items-center justify-center h-12 px-7 rounded-full bg-white text-[#2F5D50] text-[13px] font-semibold hover:bg-[#F3ECE1] transition-colors"
          >
            {t('text05', 'Explore pre-loved')}
          </Link>
        </div>
      </div>
    </section>
  )
}
