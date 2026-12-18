export const COMING_SOON_EVENT = 'kkk:coming-soon'

/** Open the "Shopping coming soon" pop-up from anywhere (e.g. a Buy now button). */
export function showComingSoon() {
  window.dispatchEvent(new CustomEvent(COMING_SOON_EVENT))
}
