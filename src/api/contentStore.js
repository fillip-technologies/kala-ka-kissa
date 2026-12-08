// Website content loaded from the backend ONCE, before the public site renders
// (see src/main.jsx). The `src/data/*.js` modules read their lists from here at import time,
// so every page, filter, stat and animation works with admin data without extra loading states.
//
// If an endpoint fails or times out, that list falls back to the built-in demo data in
// `src/data`, so the site never renders empty. Changes made in admin appear on the next page load.
import { apiRequest, PUBLIC_ENDPOINTS } from './client'

const SOURCES = {
  paintings: PUBLIC_ENDPOINTS.PAINTINGS,
  crafts: PUBLIC_ENDPOINTS.CRAFTS,
  artists: PUBLIC_ENDPOINTS.ARTISTS,
  stories: PUBLIC_ENDPOINTS.STORIES,
  events: PUBLIC_ENDPOINTS.EVENTS,
  podcasts: PUBLIC_ENDPOINTS.PODCASTS,
  opportunities: PUBLIC_ENDPOINTS.OPPORTUNITIES,
  news: PUBLIC_ENDPOINTS.NEWS,
  homeCrafts: PUBLIC_ENDPOINTS.HOMEPAGE_CRAFTS,
  banners: PUBLIC_ENDPOINTS.HOMEPAGE_BANNERS,
  site: PUBLIC_ENDPOINTS.SITE,
}

const store = {}
let loaded = false

/** Fetch all content in parallel. Never throws; failed sources simply stay unset. */
export async function preloadContent({ timeout = 6000 } = {}) {
  const results = await Promise.allSettled(
    Object.entries(SOURCES).map(async ([key, path]) => [key, (await apiRequest(path, { timeout })).data])
  )
  for (const result of results) {
    if (result.status === 'fulfilled' && result.value[1] !== undefined) {
      const [key, value] = result.value
      store[key] = value
    } else if (result.status === 'rejected') {
      console.warn('[content] using built-in data:', result.reason?.message)
    }
  }
  loaded = true
}

/** True when `key` was loaded from the backend (even if the list is empty). */
export const hasContent = (key) => Object.hasOwn(store, key)

/**
 * The backend list for `key`, mapped with `map`, or `fallback` if it could not be loaded.
 * An empty list from the backend is respected (admin removed everything) unless `keepFallbackWhenEmpty`.
 */
export function fromApi(key, fallback, map = (x) => x, { keepFallbackWhenEmpty = false } = {}) {
  if (!hasContent(key) || !Array.isArray(store[key])) return fallback
  if (keepFallbackWhenEmpty && store[key].length === 0) return fallback
  return store[key].map(map)
}

/**
 * A structured value the admin saved in a site section (e.g. `fromSite('about-content', 'team', DEMO_TEAM)`).
 * Falls back when it is missing, of a different shape than the fallback, or an empty list.
 */
export function fromSite(section, field, fallback) {
  const value = store.site?.[section]?.[field]
  if (value == null) return fallback
  if (Array.isArray(fallback)) return Array.isArray(value) && value.length ? value : fallback
  if (fallback && typeof fallback === 'object') return typeof value === 'object' && !Array.isArray(value) ? { ...fallback, ...value } : fallback
  return typeof value === typeof fallback ? value : fallback
}

export const siteSections = () => (store.site && typeof store.site === 'object' ? store.site : {})
export const homeBanners = () => (Array.isArray(store.banners) ? store.banners : [])
export const contentLoaded = () => loaded
