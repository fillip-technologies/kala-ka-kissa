import { useCallback, useEffect, useRef, useState } from 'react'
import logoImg from '../assets/logo.png'
import { LAUNCH_AT } from './launch'

// Full-screen launch screen shown instead of the website until LAUNCH_AT (src/shared/launch.js).
// It cannot be closed. It counts down to the launch and, at that moment, calls onLaunch
// so the website opens.

const LAUNCH_DAY_START = new Date('2026-12-19T00:00:00+05:30').getTime()
const DAY_MS = 24 * 60 * 60 * 1000

// "tomorrow" on 18 Dec, "today" on 19 Dec (India time)
const launchLabel = (now) => {
  if (now >= LAUNCH_DAY_START) return 'Launching today'
  if (now >= LAUNCH_DAY_START - DAY_MS) return 'Launching tomorrow'
  return 'Launching soon'
}

function timeLeft(ms) {
  const s = Math.max(0, Math.floor(ms / 1000))
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  }
}
const pad = (n) => String(n).padStart(2, '0')

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// What is coming (labels only — nothing on the site can be opened yet)
const TAGS = [
  { label: 'Paintings', cls: 'bg-[#FBE3EA] text-[#A3294F]' },
  { label: 'Crafts', cls: 'bg-[#DDF1EE] text-[#1F6F69]' },
  { label: 'Artists', cls: 'bg-[#FDEFD6] text-[#9A5B0E]' },
  { label: 'Stories', cls: 'bg-[#E6E9F7] text-[#3B4A8C]' },
]

const COUNT_BOX = {
  days: 'bg-[#E6E9F7] text-[#3B4A8C]',
  hours: 'bg-[#FBE3EA] text-[#A3294F]',
  minutes: 'bg-[#DDF1EE] text-[#1F6F69]',
  seconds: 'bg-[#FDEFD6] text-[#9A5B0E]',
}

// Petal shower: marigold, saffron, rani pink, peacock teal, cream, terracotta, indigo
const PETAL_COLORS = ['#F2B544', '#E0782C', '#C8436E', '#1F7A74', '#FFF4E3', '#904528', '#3B4A8C']
const BURST_LIFE_MS = 1800

/** Petals that fly out from (x, y) on screen, mostly upwards, then fall. */
function makePetals(x, y, count) {
  return Array.from({ length: count }, (_, i) => {
    const angle = ((-90 + (Math.random() - 0.5) * 170) * Math.PI) / 180
    const dist = 70 + Math.random() * 130
    const round = Math.random() < 0.35
    const size = 8 + Math.random() * 7
    return {
      x,
      y,
      dx: Math.cos(angle) * dist,
      dy: Math.sin(angle) * dist,
      rot: (Math.random() - 0.5) * 600,
      color: PETAL_COLORS[i % PETAL_COLORS.length],
      w: round ? size : size * 0.7,
      h: round ? size : size * 1.35,
      round,
      delay: Math.random() * 90,
      dur: 1000 + Math.random() * 500,
    }
  })
}

// Festive bunting (toran) across the top of the colour band
const FLAG_COLORS = ['#F2B544', '#C8436E', '#1F7A74', '#FFF4E3', '#3B4A8C']
const FLAGS = Array.from({ length: 20 }, (_, i) => i)

function Bunting() {
  return (
    <svg className="absolute top-0 left-0 w-full h-7" viewBox="0 0 440 28" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 2 Q220 10 440 2" fill="none" stroke="#FFF4E3" strokeOpacity="0.7" strokeWidth="1.2" />
      {FLAGS.map((i) => {
        const x = i * 22 + 2
        // sit each flag on the string's curve (a parabola dipping from y=2 to y=6)
        const y = 2 + 4 * (1 - ((x + 9 - 220) / 220) ** 2)
        return (
          <path
            key={i}
            className="kkk-flag"
            style={{ animationDelay: `${-i * 0.17}s` }}
            d={`M${x} ${y} L${x + 18} ${y} L${x + 9} ${y + 16} Z`}
            fill={FLAG_COLORS[i % FLAG_COLORS.length]}
            opacity={0.95}
          />
        )
      })}
    </svg>
  )
}

const MANDALA_PETALS = Array.from({ length: 12 }, (_, i) => i * 30)

function Mandala({ className, color = '#FFFFFF' }) {
  return (
    <svg className={className} viewBox="-100 -100 200 200" fill="none" stroke={color} aria-hidden="true">
      <circle r="96" strokeWidth="1" strokeDasharray="2 6" />
      <circle r="78" strokeWidth="1.2" />
      {MANDALA_PETALS.map((deg) => (
        <ellipse key={deg} cx="0" cy="-52" rx="13" ry="26" strokeWidth="1.4" transform={`rotate(${deg})`} />
      ))}
      <circle r="28" strokeWidth="1.4" />
      <circle r="14" strokeWidth="1.4" />
      <circle r="4" fill={color} />
    </svg>
  )
}

/**
 * entryDelay (ms): wait before the entry animation starts — used when the preloader's
 * curtain is still lifting, so the entry is seen instead of playing hidden behind it.
 * Entry: backdrop fades in → logo drops in → card rises → text follows → petals burst.
 */
export default function LaunchGate({ onLaunch, entryDelay = 0 }) {
  const [delay] = useState(entryDelay) // fixed at mount, so a later prop change cannot restart the entry
  const at = (ms) => ({ animationDelay: `${delay + ms}ms` })
  const [now, setNow] = useState(() => Date.now())
  const [bursts, setBursts] = useState([])
  const titleRef = useRef(null)
  const tiltRef = useRef(null)
  const burstId = useRef(0)
  const timers = useRef(new Set())

  // setTimeout that is cleared if the screen unmounts
  const later = useCallback((fn, ms) => {
    const t = setTimeout(() => {
      timers.current.delete(t)
      fn()
    }, ms)
    timers.current.add(t)
  }, [])

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach(clearTimeout)
  }, [])

  const burstFrom = useCallback(
    (el, count) => {
      if (!el || reducedMotion()) return
      const r = el.getBoundingClientRect()
      const id = ++burstId.current
      setBursts((b) => [...b, { id, petals: makePetals(r.left + r.width / 2, r.top + r.height / 2, count) }])
      later(() => setBursts((b) => b.filter((item) => item.id !== id)), BURST_LIFE_MS)
    },
    [later],
  )

  // Count down every second; open the website at the launch moment
  useEffect(() => {
    const tick = setInterval(() => {
      const t = Date.now()
      if (t >= LAUNCH_AT) {
        clearInterval(tick)
        onLaunch?.()
        return
      }
      setNow(t)
    }, 1000)
    return () => clearInterval(tick)
  }, [onLaunch])

  // A welcome shower of petals once the card has risen into place
  useEffect(() => {
    later(() => burstFrom(titleRef.current, 34), delay + 900)
  }, [later, burstFrom, delay])

  // Nothing behind may scroll (also stops the mobile "rubber band" pull)
  useEffect(() => {
    const { body, documentElement: html } = document
    const prev = { html: html.style.overflow, body: body.style.overflow }
    html.style.overflow = 'hidden'
    body.style.overflow = 'hidden'
    return () => {
      html.style.overflow = prev.html
      body.style.overflow = prev.body
    }
  }, [])

  // Card leans gently towards the mouse, with a soft shine where the pointer is
  const onTilt = (e) => {
    const el = tiltRef.current
    if (!el || e.pointerType !== 'mouse' || reducedMotion()) return
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width - 0.5
    const py = (e.clientY - r.top) / r.height - 0.5
    el.style.transform = `perspective(1100px) rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 8).toFixed(2)}deg)`
    el.style.setProperty('--mx', `${((px + 0.5) * 100).toFixed(1)}%`)
    el.style.setProperty('--my', `${((py + 0.5) * 100).toFixed(1)}%`)
  }
  const resetTilt = () => {
    if (tiltRef.current) tiltRef.current.style.transform = ''
  }

  const left = timeLeft(LAUNCH_AT - now)
  const units = [
    ...(left.days > 0 ? [['days', left.days, left.days === 1 ? 'Day' : 'Days']] : []),
    ['hours', left.hours, 'Hours'],
    ['minutes', left.minutes, 'Minutes'],
    ['seconds', left.seconds, 'Seconds'],
  ]

  return (
    <div
      className="fixed inset-0 z-[90] overflow-y-auto overscroll-contain bg-[#FAFAF7] font-master-body"
      role="dialog"
      aria-modal="true"
      aria-labelledby="launch-title"
    >
      {/* Soft colourful backdrop — the website itself is not shown */}
      <div className="kkk-fade-in pointer-events-none fixed inset-0 overflow-hidden" style={at(0)} aria-hidden="true">
        <div className="absolute -top-32 -left-24 w-[420px] h-[420px] rounded-full bg-[#904528]/25 blur-3xl" />
        <div className="absolute -top-24 -right-20 w-[360px] h-[360px] rounded-full bg-[#C8436E]/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-16 w-[380px] h-[380px] rounded-full bg-[#1F7A74]/15 blur-3xl" />
        <div className="absolute -bottom-40 -right-24 w-[460px] h-[460px] rounded-full bg-[#F2B544]/30 blur-3xl" />
        <Mandala color="#904528" className="kkk-spin-slow absolute left-1/2 top-1/2 -ml-[380px] -mt-[380px] w-[760px] h-[760px] opacity-[0.07]" />
      </div>

      <div className="relative min-h-full flex flex-col items-center justify-center px-4 py-8 sm:py-10">
        <img src={logoImg} alt="Kala Ka Kissa" style={at(80)} className="kkk-drop-in w-20 h-20 sm:w-24 sm:h-24 mb-5 drop-shadow-[0_10px_20px_rgba(144,69,40,0.25)]" />

        <div
          ref={tiltRef}
          onPointerMove={onTilt}
          onPointerLeave={resetTilt}
          className="group relative w-full max-w-[460px] transition-transform duration-300 ease-out will-change-transform"
        >
          <div style={at(220)} className="kkk-pop-in relative overflow-hidden rounded-[28px] bg-[#FFFDF9] shadow-[0_30px_80px_-25px_rgba(34,28,25,0.55)]">
            {/* Colour band */}
            <div
              className="relative h-[160px] overflow-hidden"
              style={{ background: 'linear-gradient(135deg, #904528 0%, #B4532E 35%, #D9782C 70%, #F2B544 100%)' }}
            >
              <Bunting />
              <Mandala className="kkk-spin-slow absolute -right-14 -bottom-16 w-[210px] h-[210px] opacity-25" />
              <Mandala className="absolute -left-10 -top-6 w-[110px] h-[110px] opacity-15" />
              <span className="kkk-float absolute left-[18%] bottom-7 w-2 h-2 rounded-full bg-[#C8436E]" aria-hidden="true" />
              <span className="kkk-float absolute left-[30%] top-12 w-1.5 h-1.5 rounded-full bg-[#FFF4E3]" style={{ animationDelay: '-1.2s' }} aria-hidden="true" />
              <span className="kkk-float absolute right-[30%] top-14 w-2 h-2 rounded-full bg-[#1F7A74]" style={{ animationDelay: '-2.1s' }} aria-hidden="true" />

              <div className="relative h-full flex flex-col items-center justify-center pt-5 text-center">
                <button
                  ref={titleRef}
                  type="button"
                  onClick={(e) => burstFrom(e.currentTarget, 26)}
                  title="Tap for a celebration"
                  className="font-devanagari text-[40px] sm:text-[44px] font-bold leading-none text-white drop-shadow-[0_2px_10px_rgba(80,25,10,0.35)] cursor-pointer select-none transition-transform duration-200 hover:scale-105 active:scale-95"
                >
                  शुभारंभ
                </button>
                <p className="mt-2 font-devanagari text-[13px] font-semibold text-[#FFF4E3]/95">— हर कलाकार का हिस्सा —</p>
              </div>
            </div>

            {/* Message */}
            <div className="p-6 sm:p-7 text-center">
              <p style={at(420)} className="kkk-fade-up inline-flex items-center gap-2 rounded-full bg-[#FDEFD6] px-3.5 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.16em] text-[#904528]">
                <span className="relative flex w-2 h-2" aria-hidden="true">
                  <span className="absolute inset-0 rounded-full bg-[#C8436E] opacity-70 motion-safe:animate-ping" />
                  <span className="relative w-2 h-2 rounded-full bg-[#C8436E]" />
                </span>
                {launchLabel(now)} · 19 Dec
              </p>
              <h1 id="launch-title" style={at(490)} className="kkk-fade-up mt-3 font-master-heading text-[25px] sm:text-[28px] font-semibold leading-tight text-[#221C19]">
                Kala Ka Kissa is <span className="italic text-[#904528]">almost here</span>
              </h1>
              <p style={at(560)} className="kkk-fade-up mt-3 text-[14.5px] leading-relaxed text-[#5E524B]">
                Our website opens on <strong className="font-semibold text-[#221C19] whitespace-nowrap">19 December at 1:00 PM</strong>. Paintings, handmade crafts and the stories of the artists behind them, all in one place.
              </p>

              {/* Countdown */}
              <div role="timer" aria-label="Time left until the website opens" style={at(630)} className="kkk-fade-up mt-5 flex justify-center gap-2 sm:gap-2.5">
                {units.map(([key, value, unitLabel]) => (
                  <div key={key} className={`w-[68px] sm:w-[76px] rounded-2xl py-2.5 ${COUNT_BOX[key]}`}>
                    <span key={key === 'seconds' ? value : undefined} className={`block font-master-heading text-[26px] sm:text-[30px] font-bold leading-none tabular-nums ${key === 'seconds' ? 'kkk-tick' : ''}`}>
                      {pad(value)}
                    </span>
                    <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.14em] opacity-80">{unitLabel}</span>
                  </div>
                ))}
              </div>

              <div style={at(700)} className="kkk-fade-up mt-5 flex flex-wrap justify-center gap-1.5 sm:gap-2" aria-label="Coming soon">
                {TAGS.map((t) => (
                  <span key={t.label} className={`px-3 sm:px-3.5 py-1.5 rounded-full text-[12.5px] sm:text-[13px] font-semibold transition-transform duration-200 hover:-translate-y-0.5 hover:-rotate-2 ${t.cls}`}>
                    {t.label}
                  </span>
                ))}
              </div>

              <button
                type="button"
                onClick={(e) => burstFrom(e.currentTarget, 40)}
                className="group/cta relative mt-6 w-full h-12 overflow-hidden rounded-full text-[14px] font-semibold text-white shadow-[0_14px_30px_-12px_rgba(144,69,40,0.8)] hover:brightness-110 active:scale-[0.98] cursor-pointer transition-[filter,transform]"
                style={{ background: 'linear-gradient(90deg, #904528 0%, #C2602E 55%, #E0952F 100%)' }}
              >
                <span className="kkk-shimmer pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent" aria-hidden="true" />
                <span className="relative inline-flex items-center gap-2">
                  Celebrate with us
                  <span className="transition-transform duration-300 group-hover/cta:rotate-12 group-hover/cta:scale-110" aria-hidden="true">✿</span>
                </span>
              </button>
            </div>
          </div>

          {/* Shine that follows the mouse */}
          <div
            className="pointer-events-none absolute inset-0 rounded-[28px] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{ background: 'radial-gradient(circle at var(--mx, 50%) var(--my, 0%), rgba(255,255,255,0.22), transparent 45%)' }}
            aria-hidden="true"
          />
        </div>

        <p style={at(700)} className="kkk-fade-up mt-6 font-devanagari text-[13px] font-semibold text-[#904528]/80">जल्द मिलते हैं · See you at the launch</p>
      </div>

      {bursts.length > 0 && (
        <div className="pointer-events-none fixed inset-0 z-[5] overflow-hidden" aria-hidden="true">
          {bursts.map((b) =>
            b.petals.map((p, i) => (
              <span
                key={`${b.id}-${i}`}
                className="kkk-petal absolute"
                style={{
                  left: p.x,
                  top: p.y,
                  width: p.w,
                  height: p.h,
                  background: p.color,
                  borderRadius: p.round ? '9999px' : '50% 50% 50% 50% / 65% 65% 35% 35%',
                  '--dx': `${p.dx}px`,
                  '--dy': `${p.dy}px`,
                  '--rot': `${p.rot}deg`,
                  animationDuration: `${p.dur}ms`,
                  animationDelay: `${p.delay}ms`,
                }}
              />
            )),
          )}
        </div>
      )}
    </div>
  )
}
