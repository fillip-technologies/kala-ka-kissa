import { Link, useParams } from 'react-router-dom';
import { usePublicData } from '../context/usePublicData.js';
import { dateRange } from '../data/events.js';
// Existing card links now open real database content, using the site's current typography.
export default function ContentDetailPage({
  kind
}) {
  const {
      slug
    } = useParams(),
    data = usePublicData();
  const row = data[kind].find(item => item.slug === slug);
  if (!row) return <main className="w-full bg-[#FFFDF9] pt-40 pb-32 px-6 text-center"><h1 className="font-master-heading text-4xl">This {kind === 'events' ? 'event' : 'article'} isn&apos;t available.</h1><Link className="mt-8 inline-block underline text-[#904528]" to={`/${kind}`}>Back to {kind}</Link></main>;
  return <main className="w-full bg-[#FFFDF9] pt-36 pb-24 px-6 sm:px-10"><article className="max-w-4xl mx-auto"><Link className="text-sm text-[#904528] underline" to={`/${kind}`}>All {kind}</Link><p className="mt-8 text-xs uppercase tracking-[0.2em] text-[#904528]">{row.type || row.category} · {row.publishedAt || dateRange(row.startDate, row.endDate)}</p><h1 className="mt-4 font-master-heading text-4xl sm:text-6xl text-[#1C1613]">{row.title}</h1><img src={row.cover} alt={row.title} className="mt-10 w-full max-h-[600px] object-cover rounded-[24px]" /><p className="mt-8 whitespace-pre-line text-base leading-relaxed text-[#5C534D]">{row.body || row.description}</p>
    {kind === 'events' && <><p className="mt-6 text-[#5C534D]">{row.venue}, {row.city} · {row.time} · {row.price}</p>{row.registerUrl ? <a className="mt-8 inline-flex h-12 items-center px-7 rounded-full bg-[#904528] text-white" href={row.registerUrl} target="_blank" rel="noreferrer">Register</a> : <Link className="mt-8 inline-flex h-12 items-center px-7 rounded-full bg-[#904528] text-white" to="/enquire?topic=Events%20%26%20workshops#enquiry-form">Enquire about this event</Link>}</>}
  </article></main>;
}
