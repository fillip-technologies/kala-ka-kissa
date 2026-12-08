import { useContext } from 'react'
import { SiteContentContext } from './site-content-context'

const isFilled = (value) =>
  value !== undefined && value !== null && !(typeof value === 'string' && value.trim() === '') && !(Array.isArray(value) && value.length === 0)

/**
 * Content of one admin-editable section, e.g. useSection('home-four-kisse').
 * Usage: const t = useSection('home-bazaar'); t('text04', 'Art that finds')
 * Returns the saved value, or the fallback when nothing (or an empty value) is saved.
 */
export function useSection(key) {
  const { sections } = useContext(SiteContentContext)
  const content = sections[key] || {}
  return (field, fallback) => (isFilled(content[field]) ? content[field] : fallback)
}

/** Active homepage banners, in admin sort order. */
export function useBanners() {
  const { banners, ready } = useContext(SiteContentContext)
  return { banners, ready }
}
