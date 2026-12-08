import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap, ScrollTrigger } from '../../../animations'
import { canvasTextureStyle } from '../../../constants/canvasTexture'
import { useAuth } from '../../../context/useAuth'
import { DISCIPLINES, OPPORTUNITY_TYPES, coverFor, daysLeft } from '../../../data/opportunities'
import { APPLY_VIA, FORM_STEPS, MODES } from '../../../data/submitOpportunity'
import { OpportunityCard } from '../artist-opportunities'
import DisciplineIcon from '../DisciplineIcon'
import { submitOpportunity } from '../../../api/forms'
import { useSection } from '../../../context/useSiteContent'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_RE = /^[+\d][\d\s-]{7,15}$/
const URL_RE = /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i
const MAX_DESC = 220

// Backend needs full URLs: "instagram.com/me" → "https://instagram.com/me"
const withScheme = (url) => (!url.trim() || /^https?:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`)
const COVER_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_COVER_BYTES = 8 * 1024 * 1024

const isoDate = (d) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
  return z.toISOString().slice(0, 10)
}

// Errors for one step (index) — Next is blocked until these are clear
function validateStep(step, v, now) {
  const e = {}
  if (step === 0) {
    if (!v.type) e.type = 'Choose what kind of opportunity this is.'
    if (v.title.trim().length < 6) e.title = 'Please add a clear title (at least 6 characters).'
    if (v.coverFile && !COVER_TYPES.includes(v.coverFile.type)) e.cover = 'Use a JPEG, PNG or WebP image.'
    else if (v.coverFile && v.coverFile.size > MAX_COVER_BYTES) e.cover = 'The image is larger than 8 MB.'
    if (!v.disciplines.length) e.disciplines = 'Pick at least one art form.'
    if (v.description.trim().length < 30) e.description = 'Please write a short description (at least 30 characters).'
  }
  if (step === 1) {
    if (v.eligibility.trim().length < 5) e.eligibility = 'Tell artists who can apply.'
    if (v.applyVia === 'external' && !URL_RE.test(v.applyLink.trim())) e.applyLink = 'Please add the link where artists should apply.'
  }
  if (step === 2) {
    if (!v.deadline) e.deadline = 'Please choose the last date to apply.'
    else if (daysLeft(v.deadline, now) < 0) e.deadline = 'The deadline cannot be in the past.'
    if (v.mode !== 'Online' && v.location.trim().length < 2) e.location = 'Which city will it take place in?'
  }
  if (step === 3) {
    if (v.organiser.trim().length < 2) e.organiser = 'Please add your organisation or your name.'
    if (v.contact.trim().length < 2) e.contact = 'Who should we talk to?'
    if (!EMAIL_RE.test(v.email.trim())) e.email = 'Please enter a valid email address.'
    if (v.phone.trim() && !PHONE_RE.test(v.phone.trim())) e.phone = 'Please enter a valid phone number.'
    if (v.website.trim() && !URL_RE.test(v.website.trim())) e.website = 'Please enter a valid link.'
    if (!v.consent) e.consent = 'Please confirm before sending.'
  }
  return e
}

// Line icons for each opportunity type (stroke = currentColor)
const TYPE_ICONS = {
  'open-call': <path d="M4 10v4h3l6 4V6L7 10H4Zm13-1.5a4 4 0 0 1 0 7M19.5 6a7.5 7.5 0 0 1 0 12" />,
  audition: (
    <>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" />
    </>
  ),
  competition: <path d="M8 4h8v5a4 4 0 0 1-8 0V4Zm0 2H5a3 3 0 0 0 3 4m8-4h3a3 3 0 0 1-3 4M12 13v4m-3.5 3h7l-1-3h-5l-1 3Z" />,
  exhibition: (
    <>
      <rect x="4" y="4" width="16" height="13" rx="1.5" />
      <path d="m7 14 3.5-4 3 3 2-2 2.5 3M9 20h6" />
    </>
  ),
  performance: <path d="M12 3.5l2.4 5 5.4.6-4 3.7 1.1 5.4L12 15.5l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6L12 3.5Z" />,
  workshop: <path d="M14.5 4.5l5 5L10 19H5v-5l9.5-9.5ZM12.5 6.5l5 5" />,
  collaboration: (
    <>
      <circle cx="9" cy="12" r="5" />
      <circle cx="15" cy="12" r="5" />
    </>
  ),
}

// Editorial underline field
const lineCls = (err, big = false) =>
  `w-full bg-transparent border-0 border-b-[1.5px] rounded-none px-0 outline-none transition-colors duration-300 placeholder:text-[#B9AEA3] focus:border-[#904528] ${
    big ? 'h-14 font-master-heading text-[1.45rem] sm:text-[1.6rem] text-[#1C1613] placeholder:italic' : 'h-12 text-[16px] text-[#221C19]'
  } ${err ? 'border-[#B4362F]' : 'border-[#DCCFBF] hover:border-[#BFAF9C]'}`

// Lined-paper textarea (line height = rule spacing)
const paperStyle = {
  backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0, transparent 31px, rgba(144,69,40,0.16) 31px, rgba(144,69,40,0.16) 32px)',
  lineHeight: '32px',
  backgroundAttachment: 'local',
}

/** Square-ish option card with icon; `multi` shows a tick badge when selected. */
function OptionCard({ type = 'radio', name, checked, onChange, icon, label }) {
  return (
    <label
      className={`group/opt relative flex flex-col justify-between gap-3 min-h-[86px] sm:min-h-[96px] p-3.5 rounded-2xl border cursor-pointer transition-all duration-300 ${
        checked
          ? 'border-[#904528] bg-[#904528]/[0.06] shadow-[0_14px_28px_-18px_rgba(144,69,40,0.9)]'
          : 'border-[#E6DDD0] bg-white hover:border-[#904528]/45 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-22px_rgba(34,28,25,0.6)]'
      }`}
    >
      <input type={type} name={name} checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        className={`grid place-items-center w-9 h-9 rounded-xl transition-colors duration-300 ${
          checked ? 'bg-[#904528] text-white' : 'bg-[#F4ECE1] text-[#904528] group-hover/opt:bg-[#904528]/10'
        }`}
      >
        {icon}
      </span>
      <span className={`text-[13px] font-semibold leading-tight ${checked ? 'text-[#7b381e]' : 'text-[#3A322D]'}`}>{label}</span>
      <span
        className={`absolute top-3 right-3 grid place-items-center w-5 h-5 rounded-full border transition-all duration-300 ${
          checked ? 'bg-[#904528] border-[#904528] text-white scale-100' : 'border-[#DCCFBF] text-transparent scale-90'
        }`}
        aria-hidden="true"
      >
        <Tick size={11} />
      </span>
      <span className="absolute inset-0 rounded-2xl ring-[#904528]/30 peer-focus-visible:ring-4 pointer-events-none" aria-hidden="true" />
    </label>
  )
}

/**
 * One horizontal form row: [number · serif question · hint] on the left, the answer on the right.
 * Stacks on small screens. `group` = a set of options (role="group" labelled by the question).
 */
function Question({ n, label, hint, required, optional, htmlFor, group, aside, error, children }) {
  const titleId = useId()
  const Title = group ? 'p' : 'label'
  return (
    <div
      {...(group ? { role: 'group', 'aria-labelledby': titleId } : {})}
      className="sf-row py-8 grid grid-cols-1 md:grid-cols-[minmax(0,0.78fr)_minmax(0,1.5fr)] gap-x-10 xl:gap-x-14 gap-y-4 min-w-0"
    >
      <div className="flex gap-3 sm:gap-4 min-w-0">
        <span className="font-master-heading italic text-[1.05rem] sm:text-[1.15rem] leading-[1.9rem] text-[#904528]/80 tabular-nums shrink-0" aria-hidden="true">
          {String(n).padStart(2, '0')}
        </span>
        <div className="min-w-0">
          <Title id={titleId} {...(group ? {} : { htmlFor })} className="block font-master-heading text-[1.2rem] sm:text-[1.3rem] leading-[1.9rem] text-[#1C1613]">
            {label}
            {required && <span className="text-[#D48D3B]">&nbsp;*</span>}
          </Title>
          {optional && <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-[#221C19]/[0.05] text-[11px] font-semibold text-[#8C7F76]">Optional</span>}
          {hint && <p className="mt-1 text-[13px] leading-snug text-[#8C7F76]">{hint}</p>}
          {aside && <div className="mt-2">{aside}</div>}
        </div>
      </div>
      <div className="min-w-0 md:pt-1">
        {children}
        {error && (
          <p role="alert" className="mt-2 flex items-center gap-1.5 text-[12.5px] text-[#B4362F]">
            <span className="w-1 h-1 rounded-full bg-[#B4362F]" />
            {error}
          </p>
        )}
      </div>
    </div>
  )
}

const Arrow = ({ flip }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={flip ? 'rotate-180' : ''}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)
function Tick({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  )
}


/** One part of the form: big italic number + title header, then its question rows. */
function FormPart({ index, id, title, hint, done, children }) {
  return (
    <div id={id} className="sf-part scroll-mt-28 rounded-[28px] bg-[#FFFDF9] border border-[#E8DDCF] shadow-[0_30px_60px_-45px_rgba(34,28,25,0.55)] overflow-hidden">
      <header className="flex items-end gap-4 sm:gap-5 px-6 sm:px-10 pt-7 sm:pt-8 pb-6 border-b border-[#EDE6DA] bg-[linear-gradient(180deg,#FBF5EC,rgba(255,253,249,0))]">
        <span className="font-master-heading italic text-[3rem] sm:text-[3.6rem] leading-[0.85] text-[#904528]" aria-hidden="true">
          {String(index + 1).padStart(2, '0')}
        </span>
        <div className="min-w-0 pb-1">
          <p className="text-[10.5px] font-bold tracking-[0.22em] uppercase text-[#8C7F76]">
            Part {index + 1} of {FORM_STEPS.length} · {hint}
          </p>
          <h3 className="mt-1 font-master-heading text-[1.6rem] sm:text-[1.9rem] leading-none text-[#1C1613]">
            {title}
            <span className="text-[#D48D3B]">.</span>
          </h3>
        </div>
        <span
          className={`ml-auto mb-1 shrink-0 inline-flex items-center gap-1.5 h-7 px-3 rounded-full text-[11.5px] font-semibold transition-all duration-500 ${
            done ? 'bg-[#2F7A4B]/10 text-[#2F7A4B] opacity-100 scale-100' : 'opacity-0 scale-90'
          }`}
          aria-hidden={!done}
        >
          <Tick size={11} />
          Done
        </span>
      </header>
      <div className="px-6 sm:px-10 py-2 divide-y divide-[#EDE6DA]">{children}</div>
    </div>
  )
}

/**
 * Submit an Opportunity — the listing form (#submit-form), horizontal layout.
 * A sticky horizontal progress bar (steps that follow the scroll, mini live preview, completeness %)
 * sits above four part cards (Basics → Details → Date & place → About you) whose questions are rows:
 * question on the left, answer on the right —
 * then a "Review & send" card with the real OpportunityCard exactly as artists will see it.
 * Sends to POST /api/opportunity-submissions → Admin → Opportunity Submissions (pending review).
 */
export default function SubmitOpportunityForm() {
  const cms = useSection('page-submit-opportunity-submit-opportunity-form')
  const sectionRef = useRef(null)
  const formRef = useRef(null)
  const { user } = useAuth()
  const [now] = useState(() => Date.now())
  const minDate = useMemo(() => isoDate(new Date(now)), [now])
  const sampleDeadline = useMemo(() => isoDate(new Date(now + 30 * 86400000)), [now])

  const blank = () => ({
    type: 'open-call',
    title: '',
    disciplines: [],
    description: '',
    eligibility: '',
    reward: '',
    applyVia: 'kkk',
    applyLink: '',
    cover: '',
    coverName: '',
    coverFile: null,
    deadline: '',
    mode: 'On-site',
    location: '',
    dates: '',
    organiser: '',
    contact: user?.name ?? '',
    email: user?.email ?? '',
    phone: '',
    website: '',
    consent: false,
  })
  const [v, setV] = useState(blank)
  const [active, setActive] = useState(0)
  const [tried, setTried] = useState(false)
  const [status, setStatus] = useState('idle') // idle | sending | sent
  const [reference, setReference] = useState('')
  const [serverError, setServerError] = useState('')

  const partErrors = FORM_STEPS.map((_, i) => validateStep(i, v, now))
  const errors = Object.assign({}, ...partErrors)
  const errorCount = Object.keys(errors).length
  const err = (k) => (tried ? errors[k] : undefined)
  const set = (k, val) => setV((p) => ({ ...p, [k]: val }))
  const partDone = partErrors.map((e) => Object.keys(e).length === 0)

  // Free the preview image when it changes / on unmount
  useEffect(() => () => v.cover && URL.revokeObjectURL(v.cover), [v.cover])

  const toggleDiscipline = (key) =>
    set('disciplines', v.disciplines.includes(key) ? v.disciplines.filter((d) => d !== key) : [...v.disciplines, key])

  const scrollToPart = (i) => document.getElementById(`sf-part-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  const submit = async (e) => {
    e.preventDefault()
    setTried(true)
    if (errorCount) {
      requestAnimationFrame(() => {
        const first = formRef.current?.querySelector('[aria-invalid="true"]')
        first?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        first?.focus({ preventScroll: true })
      })
      return
    }
    setStatus('sending')
    setServerError('')
    try {
      const result = await submitOpportunity(
        {
          ...v,
          applyLink: v.applyVia === 'external' ? withScheme(v.applyLink) : '',
          website: withScheme(v.website),
          location: v.mode === 'Online' ? 'Online' : v.location,
        },
        v.coverFile
      )
      setReference(result.reference || '')
      setStatus('sent')
    } catch (error) {
      setServerError(error.message)
      setStatus('idle')
      return
    }
    requestAnimationFrame(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  const reset = () => {
    setV(blank())
    setTried(false)
    setStatus('idle')
    setServerError('')
    setActive(0)
    requestAnimationFrame(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  // How much of the listing is filled in (drives the ring)
  const filled = [
    v.title.trim().length >= 6,
    v.disciplines.length > 0,
    v.description.trim().length >= 30,
    v.eligibility.trim().length >= 5,
    !!v.reward.trim(),
    !!v.cover,
    !!v.deadline,
    v.mode === 'Online' || v.location.trim().length >= 2,
    v.organiser.trim().length >= 2,
  ]
  const percent = Math.round((filled.filter(Boolean).length / filled.length) * 100)

  const preview = {
    id: 'preview',
    slug: 'preview',
    type: v.type,
    title: v.title.trim() || 'Your opportunity title',
    organiser: v.organiser.trim() || 'Your organisation',
    disciplines: v.disciplines.length ? v.disciplines : ['visual'],
    location: v.mode === 'Online' ? 'Online' : v.location.trim() || 'City',
    mode: v.mode,
    reward: v.reward.trim(),
    deadline: v.deadline || sampleDeadline,
    left: daysLeft(v.deadline || sampleDeadline, now),
    cover: v.cover || undefined,
  }

  // Header + cards reveal
  useGSAP(
    () => {
      const st = { trigger: sectionRef.current, start: 'top 75%' }
      gsap.from('.sf-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.sf-fade', { y: 22, opacity: 0, duration: 0.8, stagger: 0.08, delay: 0.2, ease: 'power3.out', scrollTrigger: st })
      gsap.from('.sf-rail', { y: -20, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.sf-body', start: 'top 80%' } })
    },
    { scope: sectionRef }
  )

  // Each part rises in; the rail follows whichever part is in view
  useGSAP(
    () => {
      if (status === 'sent') return
      gsap.utils.toArray('.sf-part, .sf-review').forEach((el) => {
        gsap.from(el, { y: 50, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } })
      })
      gsap.utils.toArray('.sf-part').forEach((el, i) => {
        ScrollTrigger.create({ trigger: el, start: 'top 55%', end: 'bottom 55%', onToggle: (self) => self.isActive && setActive(i) })
      })
    },
    { dependencies: [status], scope: sectionRef, revertOnUpdate: true }
  )

  const typeKeys = Object.keys(OPPORTUNITY_TYPES)
  const disciplineOptions = DISCIPLINES.filter((d) => d.key !== 'all')
  const typeIcon = (k) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {TYPE_ICONS[k]}
    </svg>
  )

  return (
    <section ref={sectionRef} id="submit-form" className="w-full overflow-x-clip font-master-body text-[#221C19] py-20 sm:py-28 scroll-mt-20" style={canvasTextureStyle}>
      <style>{`
        @keyframes sf-bob { 0%,100% { transform: translateY(0) rotate(-1.5deg) } 50% { transform: translateY(-8px) rotate(-0.5deg) } }
        @media (prefers-reduced-motion: reduce) { .sf-bob { animation: none !important } }
        #submit-form input[type="date"]::-webkit-calendar-picker-indicator { opacity: .55; cursor: pointer }
      `}</style>

      <div className="max-w-7xl mx-auto px-5 sm:px-10 lg:px-16">
        {/* ============ Header ============ */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-12 sm:mb-16">
          <div>
            <div className="sf-fade flex items-center gap-4 mb-6">
              <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
              <span className="text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">{cms('text01', "Your listing")}</span>
              <span className="hidden sm:inline font-master-heading italic text-base text-[#8C7F76]">{cms('text02', "— about five minutes")}</span>
            </div>
            <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[0.98] text-[2.6rem] sm:text-6xl lg:text-[4.2rem]">
              <span className="block overflow-hidden pb-[0.08em]">
                <span className="sf-line block">{cms('text03', "Tell us about")}</span>
              </span>
              <span className="block overflow-hidden pb-[0.08em] pl-[0.9em]">
                <span className="sf-line block">
                  {cms('text04', "your ")}<span className="italic font-medium text-[#904528]">{cms('text05', "call")}</span>
                  <span className="text-[#D48D3B]">.</span>
                </span>
              </span>
            </h2>
          </div>
          <ul className="sf-fade flex flex-wrap lg:flex-col lg:items-end gap-x-5 gap-y-2 lg:pb-3 text-[13.5px] font-medium text-[#4F4640]">
            {['Free to list', 'Reviewed within 48 hours', 'Edit any time after publishing'].map((t) => (
              <li key={t} className="inline-flex items-center gap-2">
                <span className="grid place-items-center w-5 h-5 rounded-full bg-[#904528] text-white">
                  <Tick size={11} />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div ref={formRef} className="sf-body scroll-mt-28">
          {/* ============ Sticky horizontal progress bar ============ */}
          {status !== 'sent' && (
            <div className="sf-rail sticky top-[104px] z-30 mb-6 sm:mb-8">
              <nav
                className="flex items-center gap-3 sm:gap-5 rounded-full bg-[#FFFDF9]/92 backdrop-blur-md border border-[#E8DDCF] shadow-[0_18px_40px_-26px_rgba(34,28,25,0.55)] p-2 pl-3 sm:pl-4"
                aria-label="Form progress"
              >
                <ol className="flex-1 flex items-center min-w-0">
                  {FORM_STEPS.map((s, i) => {
                    const done = partDone[i]
                    const on = active === i
                    const last = i === FORM_STEPS.length - 1
                    return (
                      <li key={s.key} className={`flex items-center min-w-0 ${last ? '' : 'flex-1'}`}>
                        <button
                          type="button"
                          onClick={() => scrollToPart(i)}
                          aria-current={on ? 'step' : undefined}
                          aria-label={`${s.label}${done ? ' (done)' : ''}`}
                          className="group/st flex items-center gap-2.5 shrink-0 cursor-pointer"
                        >
                          <span
                            className={`grid place-items-center w-8 h-8 rounded-full text-[12px] font-bold shrink-0 transition-all duration-300 ${
                              done
                                ? 'bg-[#2F7A4B] text-white'
                                : on
                                  ? 'bg-[#904528] text-white ring-4 ring-[#904528]/15'
                                  : 'bg-white border border-[#DCCFBF] text-[#9E948D] group-hover/st:border-[#904528]/50'
                            }`}
                          >
                            {done ? <Tick size={13} /> : i + 1}
                          </span>
                          <span
                            className={`hidden md:inline text-[13.5px] font-semibold whitespace-nowrap transition-colors ${
                              on ? 'text-[#904528]' : 'text-[#221C19] group-hover/st:text-[#904528]'
                            }`}
                          >
                            {s.label}
                          </span>
                        </button>
                        {!last && (
                          <span className="flex-1 h-[2px] mx-2.5 sm:mx-4 min-w-[12px] rounded-full bg-[#221C19]/[0.08] overflow-hidden" aria-hidden="true">
                            <span className="block h-full bg-[#2F7A4B] origin-left transition-transform duration-500" style={{ transform: `scaleX(${done ? 1 : 0})` }} />
                          </span>
                        )}
                      </li>
                    )
                  })}
                </ol>

                {/* Mini live preview */}
                <div className="hidden lg:flex items-center gap-3 pl-5 border-l border-[#EDE6DA] w-[250px] xl:w-[290px] shrink-0 min-w-0">
                  <img src={coverFor(preview)} alt="" className="w-10 h-10 rounded-full object-cover shrink-0 ring-2 ring-white" />
                  <div className="min-w-0">
                    <p className="text-[9.5px] font-bold tracking-[0.18em] uppercase text-[#904528] truncate">{cms('text06', "Preview · ")}{OPPORTUNITY_TYPES[v.type]}</p>
                    <p className="font-master-heading text-[14.5px] leading-tight text-[#1C1613] truncate">{preview.title}</p>
                  </div>
                </div>

                <span className="shrink-0 inline-flex items-center gap-2 h-11 pl-2 pr-4 rounded-full bg-[#904528] text-white" title="How complete your listing is">
                  <span className="relative w-7 h-7">
                    <svg width="28" height="28" viewBox="0 0 28 28" className="-rotate-90" aria-hidden="true">
                      <circle cx="14" cy="14" r="11" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="3" />
                      <circle
                        cx="14"
                        cy="14"
                        r="11"
                        fill="none"
                        stroke="#fff"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeDasharray={69.1}
                        strokeDashoffset={69.1 * (1 - percent / 100)}
                        style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(0.22,1,0.36,1)' }}
                      />
                    </svg>
                  </span>
                  <span className="text-[13px] font-semibold tabular-nums">{percent}%</span>
                </span>
              </nav>
            </div>
          )}

          {/* ============ Horizontal form ============ */}
          <div className="min-w-0">
            {status === 'sent' ? (
              <div className="rounded-[28px] bg-[#FFFDF9] border border-[#E8DDCF] shadow-[0_30px_60px_-45px_rgba(34,28,25,0.55)] px-6 sm:px-12 py-16 sm:py-20 flex flex-col items-center text-center" role="status" aria-live="polite">
                <span className="grid place-items-center w-20 h-20 rounded-full bg-[#904528] text-white shadow-[0_18px_40px_-14px_rgba(144,69,40,0.7)]">
                  <Tick size={34} />
                </span>
                <h3 className="mt-7 font-master-heading text-[2.2rem] sm:text-5xl leading-tight text-[#1C1613]">
                  {cms('text07', "Sent for review")}<span className="text-[#D48D3B]">.</span>
                </h3>
                <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[#5C534D]">
                  {cms('text08', "Thank you! Our team will check ")}<span className="font-semibold text-[#221C19]">{v.title.trim()}</span>{cms('text09', " within 48 hours and write to")}{' '}
                  <span className="font-semibold text-[#221C19]">{v.email.trim()}</span>{cms('text10', " once it's live.")}
                </p>
                <p className="mt-5 px-4 py-2 rounded-xl bg-[#F5EFE6] font-master-heading text-xl tracking-wide text-[#904528]">{reference}</p>

                <ol className="mt-9 w-full max-w-md grid grid-cols-3 gap-2 text-left">
                  {['Submitted', 'In review', 'Live'].map((s, i) => (
                    <li key={s}>
                      <span className={`block h-1 rounded-full ${i === 0 ? 'bg-[#904528]' : i === 1 ? 'bg-[#904528]/35 animate-pulse' : 'bg-[#221C19]/10'}`} />
                      <span className={`mt-2 block text-[12.5px] font-semibold ${i < 2 ? 'text-[#221C19]' : 'text-[#9E948D]'}`}>{s}</span>
                    </li>
                  ))}
                </ol>

                <div className="mt-10 flex flex-col sm:flex-row items-center gap-x-7 gap-y-4">
                  <Link to="/opportunities" className="inline-flex items-center h-12 px-7 rounded-full bg-[#221C19] text-white text-[13px] font-semibold hover:bg-[#904528] transition-colors">
                    {cms('text11', "See live opportunities")}
                  </Link>
                  <button
                    type="button"
                    onClick={reset}
                    className="text-[13px] font-semibold text-[#221C19] underline decoration-[#D48D3B] decoration-2 underline-offset-[6px] hover:text-[#904528] cursor-pointer"
                  >
                    {cms('text12', "List another opportunity")}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} noValidate aria-label="Submit an opportunity" className="space-y-6 sm:space-y-8">
                {/* ---------- 01 · Basics ---------- */}
                <FormPart index={0} id="sf-part-0" title="Basics" hint={FORM_STEPS[0].hint} done={partDone[0]}>
                  <Question n={1} group label="What kind of opportunity is it?" required error={err('type')}>
                    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2.5">
                      {typeKeys.map((k) => (
                        <OptionCard key={k} name="type" checked={v.type === k} onChange={() => set('type', k)} icon={typeIcon(k)} label={OPPORTUNITY_TYPES[k]} />
                      ))}
                    </div>
                  </Question>

                  <Question n={2} label="Give it a title" required htmlFor="so-title" hint="Short and specific — artists see this first." error={err('title')}>
                    <input
                      id="so-title"
                      value={v.title}
                      maxLength={70}
                      onChange={(e) => set('title', e.target.value)}
                      aria-invalid={!!err('title')}
                      className={lineCls(err('title'), true)}
                      placeholder="e.g. Monsoon Group Show"
                    />
                  </Question>

                  <Question n={3} group label="Which art forms is it for?" required hint="Pick all that fit." error={err('disciplines')}>
                    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2.5" aria-invalid={!!err('disciplines')}>
                      {disciplineOptions.map((d) => (
                        <OptionCard
                          key={d.key}
                          type="checkbox"
                          checked={v.disciplines.includes(d.key)}
                          onChange={() => toggleDiscipline(d.key)}
                          icon={<DisciplineIcon discipline={d.key} size={18} />}
                          label={d.label}
                        />
                      ))}
                    </div>
                  </Question>

                  <Question
                    n={4}
                    label="Describe it in a few lines"
                    required
                    htmlFor="so-desc"
                    error={err('description')}
                    aside={
                      <span className="shrink-0 text-[11.5px] tabular-nums text-[#ADA29A]">
                        {v.description.length}/{MAX_DESC}
                      </span>
                    }
                  >
                    <textarea
                      id="so-desc"
                      rows={4}
                      maxLength={MAX_DESC}
                      value={v.description}
                      onChange={(e) => set('description', e.target.value)}
                      aria-invalid={!!err('description')}
                      style={paperStyle}
                      className="w-full bg-transparent border-0 outline-none resize-none px-0 text-[16px] text-[#221C19] placeholder:text-[#B9AEA3]"
                      placeholder="What is it, and what will selected artists do?"
                    />
                  </Question>
                </FormPart>

                {/* ---------- 02 · Details ---------- */}
                <FormPart index={1} id="sf-part-1" title="Details" hint={FORM_STEPS[1].hint} done={partDone[1]}>
                  <Question n={1} label="Who can apply?" required htmlFor="so-elig" hint="Age, experience, region — anything that matters." error={err('eligibility')}>
                    <input
                      id="so-elig"
                      value={v.eligibility}
                      onChange={(e) => set('eligibility', e.target.value)}
                      aria-invalid={!!err('eligibility')}
                      className={lineCls(err('eligibility'))}
                      placeholder="Painters aged 18–30, any medium"
                    />
                  </Question>

                  <Question n={2} label="What do selected artists get?" optional htmlFor="so-reward" hint="A fee, a grant, a stage, a show, mentoring…">
                    <input id="so-reward" value={v.reward} onChange={(e) => set('reward', e.target.value)} className={lineCls()} placeholder="Exhibition + ₹15,000 grant" />
                  </Question>

                  <Question n={3} group label="How should artists apply?" error={err('applyLink')}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {APPLY_VIA.map((o) => {
                        const on = v.applyVia === o.key
                        return (
                          <label
                            key={o.key}
                            className={`relative flex gap-3 p-4 rounded-2xl border cursor-pointer transition-all duration-300 ${
                              on ? 'border-[#904528] bg-[#904528]/[0.06] shadow-[0_14px_28px_-18px_rgba(144,69,40,0.9)]' : 'border-[#E6DDD0] bg-white hover:border-[#904528]/45'
                            }`}
                          >
                            <input type="radio" name="applyVia" checked={on} onChange={() => set('applyVia', o.key)} className="sr-only" />
                            <span className={`mt-0.5 grid place-items-center w-5 h-5 rounded-full border-2 shrink-0 transition-colors ${on ? 'border-[#904528]' : 'border-[#CFC2B2]'}`}>
                              <span className={`w-2.5 h-2.5 rounded-full bg-[#904528] transition-transform ${on ? 'scale-100' : 'scale-0'}`} />
                            </span>
                            <span>
                              <span className="block text-[14px] font-semibold text-[#221C19]">{o.label}</span>
                              <span className="block mt-0.5 text-[12.5px] leading-snug text-[#6B615B]">{o.desc}</span>
                            </span>
                          </label>
                        )
                      })}
                    </div>
                    {v.applyVia === 'external' && (
                      <div className="mt-4">
                        <label htmlFor="so-link" className="sr-only">
                          {cms('text13', "Application link")}
                        </label>
                        <input
                          id="so-link"
                          type="url"
                          inputMode="url"
                          value={v.applyLink}
                          onChange={(e) => set('applyLink', e.target.value)}
                          aria-invalid={!!err('applyLink')}
                          className={lineCls(err('applyLink'))}
                          placeholder="https://your-site.com/apply"
                        />
                      </div>
                    )}
                  </Question>

                  <Question n={4} label="Add a cover image" optional htmlFor="so-cover" hint="No image? We'll use one for your art form." error={err('cover')}>
                    <label
                      htmlFor="so-cover"
                      className="group/up flex items-center gap-4 p-3 pr-5 rounded-2xl border-[1.5px] border-dashed border-[#D4C7B6] bg-[#FBF7F1] cursor-pointer hover:border-[#904528]/60 hover:bg-white transition-colors"
                    >
                      <span className="shrink-0 w-24 h-16 rounded-xl overflow-hidden bg-[#EFE6D8] grid place-items-center text-[#B5A898] group-hover/up:text-[#904528] transition-colors">
                        {v.cover ? (
                          <img src={v.cover} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M12 16V5m-4 4 4-4 4 4M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
                          </svg>
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[14.5px] font-semibold text-[#221C19] truncate">{v.coverName || 'Upload a poster or photo'}</span>
                        <span className="block text-[12px] text-[#8C7F76]">{cms('text14', "JPG or PNG · landscape works best")}</span>
                      </span>
                      <span className="shrink-0 text-[12.5px] font-semibold text-[#904528]">{v.cover ? 'Change' : 'Browse'}</span>
                    </label>
                    <input
                      id="so-cover"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      onChange={(e) => {
                        const f = e.target.files?.[0]
                        if (!f) return
                        setV((p) => ({ ...p, cover: URL.createObjectURL(f), coverName: f.name, coverFile: f }))
                      }}
                    />
                  </Question>
                </FormPart>

                {/* ---------- 03 · Date & place ---------- */}
                <FormPart index={2} id="sf-part-2" title="Date & place" hint={FORM_STEPS[2].hint} done={partDone[2]}>
                    <Question n={1} label="Last date to apply" required htmlFor="so-deadline" hint="Give artists at least two weeks." error={err('deadline')}>
                      <input
                        id="so-deadline"
                        type="date"
                        min={minDate}
                        value={v.deadline}
                        onChange={(e) => set('deadline', e.target.value)}
                        aria-invalid={!!err('deadline')}
                        className={`${lineCls(err('deadline'))} cursor-pointer`}
                      />
                    </Question>

                    <Question n={2} label="When does it happen?" optional htmlFor="so-dates" hint="Dates of the event itself.">
                      <input id="so-dates" value={v.dates} onChange={(e) => set('dates', e.target.value)} className={lineCls()} placeholder="10–14 Feb 2027" />
                    </Question>

                  <Question n={3} group label="Where does it take place?" required={v.mode !== 'Online'} error={err('location')}>
                    <div className="flex flex-col gap-5">
                      <div className="inline-flex self-start p-1 rounded-full bg-[#221C19]/[0.06] shrink-0">
                        {MODES.map((m) => (
                          <label
                            key={m}
                            className={`h-10 px-5 grid place-items-center rounded-full text-[13px] font-semibold cursor-pointer transition-all ${
                              v.mode === m ? 'bg-white text-[#904528] shadow-[0_4px_12px_-6px_rgba(34,28,25,0.5)]' : 'text-[#6B615B] hover:text-[#221C19]'
                            }`}
                          >
                            <input type="radio" name="mode" checked={v.mode === m} onChange={() => set('mode', m)} className="sr-only" />
                            {m}
                          </label>
                        ))}
                      </div>
                      {v.mode !== 'Online' && (
                        <div className="flex-1 min-w-0">
                          <label htmlFor="so-location" className="sr-only">
                            {cms('text15', "City")}
                          </label>
                          <input
                            id="so-location"
                            autoComplete="address-level2"
                            value={v.location}
                            onChange={(e) => set('location', e.target.value)}
                            aria-invalid={!!err('location')}
                            className={lineCls(err('location'))}
                            placeholder="City — e.g. Jaipur"
                          />
                        </div>
                      )}
                    </div>
                  </Question>
                </FormPart>

                {/* ---------- 04 · About you ---------- */}
                <FormPart index={3} id="sf-part-3" title="About you" hint={FORM_STEPS[3].hint} done={partDone[3]}>
                  <Question n={1} label="Who is organising it?" required htmlFor="so-org" hint="Gallery, festival, studio, trust — or your own name." error={err('organiser')}>
                    <input
                      id="so-org"
                      autoComplete="organization"
                      value={v.organiser}
                      onChange={(e) => set('organiser', e.target.value)}
                      aria-invalid={!!err('organiser')}
                      className={lineCls(err('organiser'), true)}
                      placeholder="e.g. Ghat Arts Festival"
                    />
                  </Question>

                  <Question n={2} group label="How can we reach you?" required hint="Only our team sees these details." error={err('contact') || err('email') || err('phone') || err('website')}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
                      {[
                        { id: 'so-contact', k: 'contact', label: 'Contact person', ph: 'Full name', auto: 'name' },
                        { id: 'so-email', k: 'email', label: 'Email', ph: 'you@example.com', type: 'email', auto: 'email' },
                        { id: 'so-phone', k: 'phone', label: 'Phone (optional)', ph: '+91 98xxx xxxxx', type: 'tel', auto: 'tel' },
                        { id: 'so-web', k: 'website', label: 'Website or Instagram (optional)', ph: 'instagram.com/yourpage', type: 'url' },
                      ].map((f) => (
                        <div key={f.k}>
                          <label htmlFor={f.id} className="block text-[12px] font-semibold text-[#6B615B]">
                            {f.label}
                          </label>
                          <input
                            id={f.id}
                            type={f.type ?? 'text'}
                            autoComplete={f.auto}
                            value={v[f.k]}
                            onChange={(e) => set(f.k, e.target.value)}
                            aria-invalid={!!err(f.k)}
                            className={lineCls(err(f.k))}
                            placeholder={f.ph}
                          />
                        </div>
                      ))}
                    </div>
                  </Question>
                </FormPart>

                {/* ---------- 05 · Review & send ---------- */}
                <div className="sf-review rounded-[28px] overflow-hidden border border-[#E0CDB6] shadow-[0_30px_60px_-40px_rgba(34,28,25,0.6)] grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] bg-[#FFFDF9]">
                  <div className="relative px-6 sm:px-10 py-9 sm:py-10 bg-[linear-gradient(160deg,#F6E8D6,#FBF3E8_60%,#FFFDF9)]">
                    <div
                      className="absolute inset-0 opacity-[0.3] pointer-events-none"
                      style={{ backgroundImage: 'radial-gradient(rgba(144,69,40,0.35) 1px, transparent 1px)', backgroundSize: '22px 22px' }}
                      aria-hidden="true"
                    />
                    <p className="relative text-[10.5px] font-bold tracking-[0.22em] uppercase text-[#904528]">{cms('text16', "How artists will see it")}</p>
                    <div className="relative mt-6 max-w-[330px] mx-auto">
                      <div className="sf-bob animate-[sf-bob_7s_ease-in-out_infinite] pointer-events-none select-none drop-shadow-[0_26px_34px_rgba(60,30,15,0.25)]" inert>
                        <OpportunityCard opp={preview} />
                      </div>
                    </div>
                  </div>

                  <div className="px-6 sm:px-10 py-9 sm:py-10 flex flex-col border-t md:border-t-0 md:border-l border-[#EDE6DA]">
                    <div className="flex items-end gap-4">
                      <span className="font-master-heading italic text-[3rem] sm:text-[3.6rem] leading-[0.85] text-[#904528]" aria-hidden="true">
                        05
                      </span>
                      <h3 className="pb-1 font-master-heading text-[1.6rem] sm:text-[1.9rem] leading-none text-[#1C1613]">
                        {cms('text17', "Review & send")}<span className="text-[#D48D3B]">.</span>
                      </h3>
                    </div>
                    <p className="mt-4 text-[14px] leading-relaxed text-[#5C534D]">
                      {cms('text18', "Check the preview — this is exactly what artists will see. Our team reviews every listing within 48 hours before it goes live.")}
                    </p>

                    <ul className="mt-6 space-y-2.5">
                      {FORM_STEPS.map((s, i) => (
                        <li key={s.key}>
                          <button type="button" onClick={() => scrollToPart(i)} className="group/ck w-full flex items-center gap-3 text-left cursor-pointer">
                            <span className={`grid place-items-center w-6 h-6 rounded-full shrink-0 ${partDone[i] ? 'bg-[#2F7A4B] text-white' : 'border border-[#DCCFBF] text-[#9E948D] text-[11px] font-bold'}`}>
                              {partDone[i] ? <Tick size={12} /> : i + 1}
                            </span>
                            <span className="text-[14px] font-medium text-[#221C19] group-hover/ck:text-[#904528] transition-colors">{s.label}</span>
                            <span className={`ml-auto text-[12px] ${partDone[i] ? 'text-[#2F7A4B]' : 'text-[#9E948D]'}`}>{partDone[i] ? 'Done' : 'To do'}</span>
                          </button>
                        </li>
                      ))}
                    </ul>

                    <label className={`mt-7 flex items-start gap-3 cursor-pointer select-none rounded-xl transition-colors ${err('consent') ? 'bg-[#FDF3F1] -mx-3 px-3 py-2.5' : ''}`}>
                      <input
                        type="checkbox"
                        checked={v.consent}
                        onChange={(e) => set('consent', e.target.checked)}
                        aria-invalid={!!err('consent')}
                        className="mt-1 w-4 h-4 accent-[#904528] shrink-0"
                      />
                      <span className={`text-[13px] leading-relaxed ${err('consent') ? 'text-[#B4362F]' : 'text-[#5C534D]'}`}>
                        {cms('text19', "The details are correct, it's free for artists to apply, and Kala Ka Kissa may review and edit the listing before publishing.")}
                      </span>
                    </label>

                    {serverError && (
                      <p role="alert" className="mt-4 rounded-xl border border-[#B4362F]/30 bg-[#FDF3F1] px-4 py-3 text-[13px] text-[#B4362F]">
                        {serverError}
                      </p>
                    )}

                    {tried && errorCount > 0 && (
                      <p role="alert" className="mt-4 rounded-xl bg-[#FDF3F1] px-4 py-3 text-[13px] text-[#B4362F]">
                        {errorCount === 1 ? 'One thing still needs your attention' : `${errorCount} things still need your attention`}{cms('text20', " — they're marked in red above.")}
                      </p>
                    )}

                    <div className="mt-auto pt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                      <button
                        type="submit"
                        disabled={status === 'sending'}
                        className="group self-start shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-3 h-14 pl-8 pr-2 rounded-full bg-[#904528] text-white text-sm font-semibold tracking-wide shadow-[0_16px_32px_-14px_rgba(144,69,40,0.75)] hover:bg-[#7b381e] disabled:opacity-80 disabled:cursor-wait transition-colors cursor-pointer"
                      >
                        <span>{status === 'sending' ? 'Sending…' : 'Send for review'}</span>
                        <span className="grid place-items-center w-10 h-10 rounded-full bg-white/15 transition-transform duration-300 group-hover:translate-x-0.5">
                          {status === 'sending' ? <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" /> : <Arrow />}
                        </span>
                      </button>
                      {!user && (
                        <p className="text-[12.5px] text-[#8C7F76]">
                          <Link to="/login" state={{ from: '/opportunities/submit' }} className="font-semibold text-[#904528] underline underline-offset-4">
                            {cms('text21', "Log in")}
                          </Link>{' '}
                          {cms('text22', "to track its status.")}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
