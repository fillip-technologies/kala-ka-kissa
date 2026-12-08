import { useMemo } from 'react'
import { SiteContentContext } from './site-content-context'
import { siteSections, homeBanners } from '../api/contentStore'

// Admin-editable website content, preloaded in src/main.jsx before the site renders:
//   sections — GET /api/site             (Admin → Website Pages / Website Sections)
//   banners  — GET /api/homepage/banners (Admin → Homepage Banners)
// Components read it with useSection(key) / useBanners() and fall back to their built-in text.
export default function SiteContentProvider({ children }) {
  // Preload has finished (or timed out) before this renders, so content is always ready here.
  const value = useMemo(() => ({ sections: siteSections(), banners: homeBanners(), ready: true }), [])
  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>
}
