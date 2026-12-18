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
    let settleTimer
    let stopTimer
    let observer
    let stopped = false

    const targetTop = (el) => Math.max(0, el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET)

    const stop = () => {
      stopped = true
      clearTimeout(settleTimer)
      clearTimeout(stopTimer)
      observer?.disconnect()
      window.removeEventListener('wheel', stop)
      window.removeEventListener('touchstart', stop)
      window.removeEventListener('keydown', stop)
    }

    // The target may not be rendered yet (preloader / first paint) — retry briefly.
    const scroll = () => {
      const el = document.getElementById(id)
      if (!el) {
        if (tries++ < 20) timer = setTimeout(scroll, 100)
        return
      }
      window.scrollTo({ top: targetTop(el), behavior: 'smooth' })

      // Images / animations above the target can still change the page height after this
      // (which used to leave the view near the footer). Keep re-aligning until the layout
      // settles, or until the visitor scrolls on their own.
      window.addEventListener('wheel', stop, { passive: true })
      window.addEventListener('touchstart', stop, { passive: true })
      window.addEventListener('keydown', stop)
      const realign = () => {
        clearTimeout(settleTimer)
        settleTimer = setTimeout(() => {
          if (stopped) return
          if (Math.abs(window.scrollY - targetTop(el)) > 4) window.scrollTo({ top: targetTop(el), behavior: 'smooth' })
        }, 120)
      }
      if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(realign)
        observer.observe(document.body)
      }
      realign()
      window.addEventListener('load', realign, { once: true })
      stopTimer = setTimeout(stop, 2500)
    }

    timer = setTimeout(scroll, 50)
    return () => {
      clearTimeout(timer)
      stop()
    }
  }, [location.key, location.hash])
}
