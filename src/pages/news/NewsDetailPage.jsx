import { Link, useParams } from 'react-router-dom'
import { news, NEWS_CATEGORIES, formatNewsDate } from '../../data/news'

/** /news/:slug — one article, with a few more to read. */
export default function NewsDetailPage() {
  const { slug } = useParams()
  const article = news.find((n) => n.slug === slug)

  if (!article) {
    return (
      <main className="w-full font-master-body bg-[#FFFDF9] pt-40 pb-32 px-6 text-center min-h-[70vh]">
        <h1 className="font-master-heading text-4xl text-[#1C1613]">This article isn’t available.</h1>
        <Link to="/news" className="mt-8 inline-block underline text-[#904528]">Back to all news</Link>
      </main>
    )
  }

  const body = article.body || article.excerpt || ''
  // Don't repeat the summary when the article text is only the summary
  const showExcerpt = article.excerpt && article.excerpt.trim() !== body.trim()
  const more = news.filter((n) => n.slug !== article.slug).slice(0, 3)

  return (
    <main className="w-full font-master-body bg-[#FFFDF9] pt-32 sm:pt-40 pb-24">
      <article className="mx-auto max-w-3xl px-5 sm:px-8">
        <Link to="/news" className="text-[13px] font-semibold text-[#904528] hover:underline">← All news</Link>
        <p className="mt-8 text-[12px] font-semibold uppercase tracking-[0.2em] text-[#904528]">
          {NEWS_CATEGORIES[article.category] || article.category} · {formatNewsDate(article.publishedAt)}
          {article.readTime ? ` · ${article.readTime}` : ''}
        </p>
        <h1 className="mt-3 font-master-heading text-4xl sm:text-5xl leading-tight text-[#1C1613]">{article.title}</h1>
        {showExcerpt && <p className="mt-5 text-lg leading-relaxed text-[#6B615B]">{article.excerpt}</p>}
        {article.cover && <img src={article.cover} alt="" className="mt-8 w-full max-h-[520px] object-cover rounded-[24px]" />}
        <div className="mt-8 whitespace-pre-line text-[17px] leading-8 text-[#3D3531]">{body}</div>
      </article>

      {more.length > 0 && (
        <section className="mx-auto mt-20 max-w-5xl px-5 sm:px-8 border-t border-[#EDE6DA] pt-10">
          <h2 className="font-master-heading text-2xl text-[#1C1613]">More news</h2>
          <ul className="mt-6 grid gap-6 sm:grid-cols-3">
            {more.map((n) => (
              <li key={n.slug}>
                <Link to={`/news/${n.slug}`} className="group block">
                  <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-[#EDE7DC]">
                    {n.cover && <img src={n.cover} alt="" loading="lazy" className="w-full h-full object-cover" />}
                  </div>
                  <p className="mt-3 font-master-heading text-lg leading-snug text-[#1C1613] group-hover:text-[#904528]">{n.title}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  )
}
