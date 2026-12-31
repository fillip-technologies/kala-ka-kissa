// Shared pleasant two-tone notification chime using the Web Audio API (no external mp3 needed).
const MUTE_KEY = 'kkk-chat-muted'
let sharedCtx = null

export function isSoundMuted() {
  try {
    return localStorage.getItem(MUTE_KEY) === '1'
  } catch {
    return false
  }
}

export function setSoundMuted(muted) {
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0')
  } catch {
    // ignore storage restrictions
  }
  return Boolean(muted)
}

function getCtx() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext
  if (!AudioCtx) return null
  if (!sharedCtx) sharedCtx = new AudioCtx()
  if (sharedCtx.state === 'suspended') sharedCtx.resume().catch(() => {})
  return sharedCtx
}

// Unlock AudioContext on first user interaction so browsers allow incoming chat chimes.
if (typeof window !== 'undefined') {
  const unlock = () => {
    getCtx()
    window.removeEventListener('pointerdown', unlock)
    window.removeEventListener('keydown', unlock)
  }
  window.addEventListener('pointerdown', unlock, { passive: true })
  window.addEventListener('keydown', unlock, { passive: true })
}

export function playChatSound() {
  if (isSoundMuted()) return
  try {
    const ctx = getCtx()
    if (!ctx) return
    const now = ctx.currentTime
    // Two gentle notes: D5 -> A5
    const notes = [
      { freq: 587.33, start: 0, dur: 0.14 },
      { freq: 880, start: 0.12, dur: 0.2 },
    ]
    for (const n of notes) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(n.freq, now + n.start)
      gain.gain.setValueAtTime(0.001, now + n.start)
      gain.gain.exponentialRampToValueAtTime(0.12, now + n.start + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.start + n.dur)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + n.start)
      osc.stop(now + n.start + n.dur + 0.02)
    }
  } catch {
    // Ignore if audio is blocked or unavailable
  }
}
