import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

// Some menu items share a section: #marketplace → Bazaar (crafts tab), #artists → Artist Spotlight.
const HASH_ALIASES = {
  marketplace: 'gallery',
  artists: 'stories',
}

const NAV_OFFSET = 90 // height of the fixed navbar

/**
 * Smooth-scrolls to the element matching the URL #hash on every navigation
 * (also when the same link is clicked twice). Dispatches `kkk:hash` so
 * sections can react (e.g. the Bazaar switching tabs).
 */
export default function useScrollToHash() {
  const location = useLocation()

  useEffect(() => {
    const hash = location.hash.replace('#', '')
    // Plain page navigation (e.g. /about) starts at the top of the new page
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      return
    }

    window.dispatchEvent(new CustomEvent('kkk:hash', { detail: hash }))

    const id = HASH_ALIASES[hash] ?? hash
    let tries = 0
    let timer

    // The target may not be rendered yet (preloader / first paint) — retry briefly.
    const scroll = () => {
      const el = document.getElementById(id)
      if (!el) {
        if (tries++ < 20) timer = setTimeout(scroll, 100)
        return
      }
      const top = el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET
      window.scrollTo({ top, behavior: 'smooth' })
    }

    timer = setTimeout(scroll, 50)
    return () => clearTimeout(timer)
  }, [location.key, location.hash])
}
