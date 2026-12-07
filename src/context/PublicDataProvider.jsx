import { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { buildPublicData } from '../services/publicData.js';
import { PublicDataContext } from './public-data-context.js';

// Load before mounting sections so scroll animations measure the real content.
// A failed backend shows Retry; it never silently replaces records with demo data.
export default function PublicDataProvider({
  children
}) {
  const [data, setData] = useState(null),
    [error, setError] = useState(''),
    [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const resources = {
      sections: '/site',
      paintings: '/paintings',
      crafts: '/crafts',
      artists: '/artists',
      stories: '/stories',
      events: '/events',
      podcasts: '/podcasts',
      opportunities: '/opportunities',
      news: '/news',
      banners: '/homepage/banners',
      craftCards: '/homepage/crafts'
    };
    Promise.all(Object.entries(resources).map(async ([key, url]) => [key, (await api(url, {
      signal: controller.signal
    })).data])).then(entries => {
      if (!controller.signal.aborted) setData(buildPublicData(Object.fromEntries(entries)));
    }).catch(error => {
      if (!controller.signal.aborted) setError(error.message);
    });
    return () => controller.abort();
  }, [attempt]);
  if (!data) return <main className="min-h-screen grid place-items-center font-master-body bg-[#FAFAF7]"><div role={error ? 'alert' : 'status'}>{error ? <><p>Unable to load website content: {error}</p><button className="mt-4 underline" onClick={() => {
          setError('');
          setAttempt(n => n + 1);
        }}>Retry</button></> : <p>Loading Kala Ka Kissa…</p>}</div></main>;
  return <PublicDataContext.Provider value={data}>{children}</PublicDataContext.Provider>;
}
