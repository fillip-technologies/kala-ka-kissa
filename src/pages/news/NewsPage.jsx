import { useState } from 'react'
import { Link } from 'react-router-dom'
import { news, NEWS_CATEGORIES, formatNewsDate } from '../../data/news'

const byNewest = [...news].sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)))

/** /news — every published art news article, newest first, filterable by category. */
export default function NewsPage() {
  const [category, setCategory] = useState('')
  const categories = [...new Set(byNewest.map((n) => n.category))]
  const rows = category ? byNewest.filter((n) => n.category === category) : byNewest

  return (
    <main className="w-full font-master-body bg-[#FFFDF9] pt-32 sm:pt-40 pb-24 min-h-[70vh]">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-[#904528]">Art news</p>
        <h1 className="mt-2 font-master-heading text-4xl sm:text-5xl text-[#1C1613]">What’s happening in the art world</h1>

        {categories.length > 1 && (
          <div className="mt-8 flex flex-wrap gap-2">
            {['', ...categories].map((key) => (
              <button
                key={key || 'all'}
                type="button"
                aria-pressed={category === key}
                onClick={() => setCategory(key)}
                className={`px-4 py-2 rounded-full border text-[13px] font-semibold cursor-pointer transition-colors ${category === key ? 'bg-[#221C19] border-[#221C19] text-white' : 'border-[#E0D5C7] text-[#3D3531] hover:border-[#904528]'}`}
              >
                {key ? NEWS_CATEGORIES[key] || key : 'All'}
              </button>
            ))}
          </div>
        )}

        {rows.length === 0 ? (
          <p className="mt-12 text-[#6B615B]">No news has been published yet.</p>
        ) : (
          <ul className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((n) => (
              <li key={n.slug}>
                <Link to={`/news/${n.slug}`} className="group block">
                  <div className="aspect-[16/10] rounded-[20px] overflow-hidden bg-[#EDE7DC]">
                    {n.cover && <img src={n.cover} alt="" loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />}
                  </div>
                  <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#904528]">
                    {NEWS_CATEGORIES[n.category] || n.category} · {formatNewsDate(n.publishedAt)}
                  </p>
                  <h2 className="mt-2 font-master-heading text-2xl leading-snug text-[#1C1613] group-hover:text-[#904528] transition-colors">{n.title}</h2>
                  <p className="mt-2 text-[14px] leading-relaxed text-[#6B615B]">{n.excerpt}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  )
}
