import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../../../animations'
import { canvasTextureStyle } from '../../../../constants/canvasTexture'
import { useAuth } from '../../../../context/useAuth'
import { DISCIPLINES } from '../../../../data/opportunities'
import { submitApplication } from '../../../../api/forms'
import { useSection } from '../../../../context/useSiteContent'

// Backend accepts these sample types (max 8 MB): PDF, JPEG, PNG, WebP, MP3, WAV
const SAMPLE_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'audio/mpeg', 'audio/wav', 'audio/x-wav', 'audio/wave']
const MAX_SAMPLE_BYTES = 8 * 1024 * 1024
// "instagram.com/me" → "https://instagram.com/me" (backend needs a full URL)
const withScheme = (url) => (/^https?:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`)

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_RE = /^[+\d][\d\s-]{7,15}$/
const URL_RE = /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i
const MAX_NOTE = 500

function validate(v) {
  const e = {}
  if (v.name.trim().length < 2) e.name = 'Please enter your full name.'
  if (!EMAIL_RE.test(v.email.trim())) e.email = 'Please enter a valid email address.'
  if (v.phone.trim() && !PHONE_RE.test(v.phone.trim())) e.phone = 'Please enter a valid phone number.'
  if (v.city.trim().length < 2) e.city = 'Please tell us where you are based.'
  if (!URL_RE.test(v.portfolio.trim())) e.portfolio = 'Please add a link to your work (website, Instagram, YouTube or Drive).'
  if (v.note.trim().length < 20) e.note = 'Please write a few lines (at least 20 characters).'
  if (!v.consent) e.consent = 'Please confirm so the organisers can contact you.'
  if (v.sampleFile && !SAMPLE_TYPES.includes(v.sampleFile.type)) e.sample = 'Use a PDF, JPEG, PNG, WebP, MP3 or WAV file.'
  else if (v.sampleFile && v.sampleFile.size > MAX_SAMPLE_BYTES) e.sample = 'The file is larger than 8 MB.'
  return e
}

const labelCls = 'block mb-2 text-[11px] font-bold tracking-[0.18em] uppercase text-[#4F4640]'
const inputCls = (err) =>
  `w-full h-[52px] px-4 rounded-2xl bg-[#FAF6F0] border text-[15px] text-[#221C19] placeholder:text-[#ADA29A] outline-none transition-all duration-200 focus:bg-white focus:border-[#904528] focus:ring-4 focus:ring-[#904528]/10 ${
    err ? 'border-[#B4362F]/70 bg-[#FDF3F1]' : 'border-[#E6DDD0] hover:border-[#D4C7B6]'
  }`

function FieldError({ id, msg }) {
  if (!msg) return null
  return (
    <p id={id} role="alert" className="mt-1.5 text-[12.5px] text-[#B4362F]">
      {msg}
    </p>
  )
}

/**
 * Opportunity detail — apply section (#apply). A proper on-page form (not a popup).
 * Prefills name/email when logged in. Closed calls show a notice instead.
 * Sends to POST /api/opportunities/:slug/applications → Admin → Opportunity Applications.
 * Opportunities that take applications on the organiser's own site show their link instead.
 */
export default function ApplyForm({ opp }) {
  const cms = useSection('page-opportunities-apply-form')
  const sectionRef = useRef(null)
  const { user } = useAuth()
  const closed = opp.left < 0
  const external = opp.applyVia === 'external' && opp.applyLink

  const empty = {
    name: user?.name ?? '',
    email: user?.email ?? '',
    phone: '',
    city: '',
    discipline: opp.disciplines[0],
    portfolio: '',
    sample: '',
    sampleFile: null,
    note: '',
    consent: false,
  }
  const [v, setV] = useState(empty)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [status, setStatus] = useState('idle') // idle | sending | sent
  const [ref, setRef] = useState('')
  const [serverError, setServerError] = useState('')

  const set = (k, val) => {
    const next = { ...v, [k]: val }
    setV(next)
    if (submitted) setErrors(validate(next))
  }
  const err = (k) => (submitted ? errors[k] : undefined)

  const submit = async (e) => {
    e.preventDefault()
    setSubmitted(true)
    const errs = validate(v)
    setErrors(errs)
    if (Object.keys(errs).length) {
      requestAnimationFrame(() => sectionRef.current?.querySelector('[aria-invalid="true"]')?.focus())
      return
    }
    setStatus('sending')
    setServerError('')
    try {
      const result = await submitApplication(opp.slug, { ...v, portfolio: withScheme(v.portfolio) }, v.sampleFile)
      setRef(result.reference || '')
      setStatus('sent')
    } catch (error) {
      setServerError(error.message)
      setStatus('idle')
    }
  }

  useGSAP(
    () => {
      const st = { trigger: sectionRef.current, start: 'top 75%' }
      gsap.from('.af-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.af-fade', { y: 22, opacity: 0, duration: 0.8, stagger: 0.08, delay: 0.2, ease: 'power3.out', scrollTrigger: st })
      gsap.from('.af-card', { y: 50, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: st })
    },
    { scope: sectionRef }
  )

  return (
    <section ref={sectionRef} id="apply" className="w-full font-master-body py-20 sm:py-28 scroll-mt-24" style={canvasTextureStyle}>
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
        {/* ============ Intro ============ */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 self-start">
          <div className="af-fade flex items-center gap-4 mb-6">
            <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
            <span className="text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">{cms('text01', "Apply")}</span>
          </div>
          <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[0.98] text-[2.6rem] sm:text-6xl lg:text-[3.6rem]">
            <span className="block overflow-hidden pb-[0.08em]">
              <span className="af-line block">{cms('text02', "Step into")}</span>
            </span>
            <span className="block overflow-hidden pb-[0.08em] pl-[0.6em]">
              <span className="af-line block">
                {cms('text03', "the ")}<span className="italic font-medium text-[#904528]">{cms('text04', "light")}</span>
                <span className="text-[#D48D3B]">.</span>
              </span>
            </span>
          </h2>
          <p className="af-fade mt-6 max-w-md text-[15px] leading-relaxed text-[#5C534D]">
            {cms('text05', "You're applying for ")}<span className="font-semibold text-[#221C19]">{opp.title}</span>{cms('text06', ". It takes about five minutes.")}
          </p>

          <div className="af-fade mt-8 rounded-2xl bg-[#FFFDF9]/80 border border-[#E8DDCF] p-5">
            <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#8C7F76]">{cms('text07', "Keep these ready")}</p>
            <ul className="mt-3 space-y-2.5">
              {opp.keepReady.map((t) => (
                <li key={t} className="flex items-start gap-2.5 text-[14px] text-[#221C19]">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#D48D3B] shrink-0" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          {!user && (
            <p className="af-fade mt-5 text-[13px] text-[#6B615B]">
              {cms('text08', "Have an account?")}{' '}
              <Link to="/login" state={{ from: `/opportunities/${opp.slug}` }} className="font-semibold text-[#904528] underline underline-offset-4">
                {cms('text09', "Log in")}
              </Link>{' '}
              {cms('text10', "to fill in your details faster.")}
            </p>
          )}
        </div>

        {/* ============ Form card ============ */}
        <div className="lg:col-span-7">
          <div className="af-card rounded-[30px] bg-[#FFFDF9] border border-[#E8DDCF] shadow-[0_40px_80px_-45px_rgba(34,28,25,0.55)] p-6 sm:p-9 lg:p-10">
            {closed ? (
              <div className="py-14 text-center">
                <h3 className="font-master-heading text-3xl text-[#1C1613]">{cms('text11', "Applications are closed.")}</h3>
                <p className="mt-2 text-[14px] text-[#6B615B]">{cms('text12', "This call closed on its deadline. There are more open calls below.")}</p>
                <Link to="/opportunities#listings" className="mt-6 inline-flex items-center h-11 px-6 rounded-full bg-[#221C19] text-white text-[13px] font-semibold hover:bg-[#904528] transition-colors">
                  {cms('text13', "See open opportunities")}
                </Link>
              </div>
            ) : external ? (
              <div className="py-14 text-center">
                <h3 className="font-master-heading text-3xl text-[#1C1613]">{cms('text14', 'Apply with the organiser')}.</h3>
                <p className="mt-2 text-[14px] text-[#6B615B]">{opp.organiser} takes applications on their own website.</p>
                <a href={opp.applyLink} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center h-11 px-6 rounded-full bg-[#221C19] text-white text-[13px] font-semibold hover:bg-[#904528] transition-colors">
                  {cms('text15', 'Open application form')} ↗
                </a>
              </div>
            ) : status === 'sent' ? (
              <div className="py-12 sm:py-16 flex flex-col items-center text-center" role="status" aria-live="polite">
                <span className="grid place-items-center w-20 h-20 rounded-full bg-[#904528] text-white shadow-[0_18px_40px_-14px_rgba(144,69,40,0.7)]">
                  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m5 12.5 4.5 4.5L19 7.5" />
                  </svg>
                </span>
                <h3 className="mt-7 font-master-heading text-[2.2rem] sm:text-5xl leading-tight text-[#1C1613]">
                  {cms('text16', "Application sent")}<span className="text-[#D48D3B]">.</span>
                </h3>
                <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-[#5C534D]">
                  {opp.organiser} will review it and write to <span className="font-semibold text-[#221C19]">{v.email}</span>{cms('text19', ". Keep your reference handy:")}
                </p>
                <p className="mt-4 px-4 py-2 rounded-xl bg-[#F5EFE6] font-master-heading text-xl tracking-wide text-[#904528]">{ref}</p>
                <Link to="/opportunities#listings" className="mt-8 text-[14px] font-semibold text-[#221C19] underline decoration-[#D48D3B] decoration-2 underline-offset-[6px] hover:text-[#904528]">
                  {cms('text20', "Browse more opportunities")}
                </Link>
              </div>
            ) : (
              <form onSubmit={submit} noValidate aria-label={`Apply for ${opp.title}`}>
                <div className="pb-6 mb-7 border-b border-[#EDE6DA]">
                  <h3 className="font-master-heading text-2xl sm:text-[1.75rem] text-[#1C1613]">{cms('text21', "Your application")}</h3>
                  <p className="mt-1 text-[13px] text-[#8C7F76]">
                    {cms('text22', "Fields marked ")}<span className="text-[#904528]">*</span>{cms('text23', " are required.")}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-5">
                  <div>
                    <label htmlFor="ap-name" className={labelCls}>{cms('text24', "Full name ")}<span className="text-[#904528]">*</span></label>
                    <input id="ap-name" autoComplete="name" value={v.name} onChange={(e) => set('name', e.target.value)} aria-invalid={!!err('name')} className={inputCls(err('name'))} placeholder="e.g. Ananya Sharma" />
                    <FieldError id="ap-name-err" msg={err('name')} />
                  </div>
                  <div>
                    <label htmlFor="ap-email" className={labelCls}>{cms('text25', "Email ")}<span className="text-[#904528]">*</span></label>
                    <input id="ap-email" type="email" autoComplete="email" value={v.email} onChange={(e) => set('email', e.target.value)} aria-invalid={!!err('email')} className={inputCls(err('email'))} placeholder="you@example.com" />
                    <FieldError id="ap-email-err" msg={err('email')} />
                  </div>
                  <div>
                    <label htmlFor="ap-phone" className={labelCls}>{cms('text26', "Phone ")}<span className="normal-case tracking-normal font-medium text-[#9E948D]">{cms('text27', "(optional)")}</span></label>
                    <input id="ap-phone" type="tel" inputMode="tel" autoComplete="tel" value={v.phone} onChange={(e) => set('phone', e.target.value)} aria-invalid={!!err('phone')} className={inputCls(err('phone'))} placeholder="+91 98xxx xxxxx" />
                    <FieldError id="ap-phone-err" msg={err('phone')} />
                  </div>
                  <div>
                    <label htmlFor="ap-city" className={labelCls}>{cms('text28', "City ")}<span className="text-[#904528]">*</span></label>
                    <input id="ap-city" autoComplete="address-level2" value={v.city} onChange={(e) => set('city', e.target.value)} aria-invalid={!!err('city')} className={inputCls(err('city'))} placeholder="Where are you based?" />
                    <FieldError id="ap-city-err" msg={err('city')} />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="ap-discipline" className={labelCls}>{cms('text29', "Your art form")}</label>
                    <select id="ap-discipline" value={v.discipline} onChange={(e) => set('discipline', e.target.value)} className={`${inputCls()} cursor-pointer`}>
                      {DISCIPLINES.filter((d) => d.key !== 'all').map((d) => (
                        <option key={d.key} value={d.key}>
                          {d.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="ap-portfolio" className={labelCls}>{cms('text30', "Link to your work ")}<span className="text-[#904528]">*</span></label>
                    <input id="ap-portfolio" type="url" inputMode="url" value={v.portfolio} onChange={(e) => set('portfolio', e.target.value)} aria-invalid={!!err('portfolio')} className={inputCls(err('portfolio'))} placeholder="Website, Instagram, YouTube or Google Drive link" />
                    <FieldError id="ap-portfolio-err" msg={err('portfolio')} />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="ap-sample" className={labelCls}>{cms('text31', "Work sample ")}<span className="normal-case tracking-normal font-medium text-[#9E948D]">{cms('text32', "(optional · PDF, image or audio)")}</span></label>
                    <label
                      htmlFor="ap-sample"
                      className="flex items-center justify-between gap-4 h-[52px] px-4 rounded-2xl border border-dashed border-[#D4C7B6] bg-[#FAF6F0] text-[14px] text-[#6B615B] cursor-pointer hover:border-[#904528]/60 transition-colors"
                    >
                      <span className="truncate">{v.sample || 'Choose a file'}</span>
                      <span className="shrink-0 text-[12px] font-semibold text-[#904528]">{cms('text33', "Browse")}</span>
                    </label>
                    <input id="ap-sample" type="file" accept=".pdf,image/*,audio/*" className="sr-only" onChange={(e) => {
                      const file = e.target.files?.[0] ?? null
                      const next = { ...v, sample: file?.name ?? '', sampleFile: file }
                      setV(next)
                      if (submitted) setErrors(validate(next))
                    }} />
                    <FieldError id="ap-sample-err" msg={err('sample')} />
                  </div>

                  <div className="sm:col-span-2">
                    <div className="flex items-end justify-between">
                      <label htmlFor="ap-note" className={labelCls}>{cms('text34', "Why you? ")}<span className="text-[#904528]">*</span></label>
                      <span className="mb-2 text-[11px] tabular-nums text-[#ADA29A]">
                        {v.note.length} / {MAX_NOTE}
                      </span>
                    </div>
                    <textarea
                      id="ap-note"
                      rows={5}
                      maxLength={MAX_NOTE}
                      value={v.note}
                      onChange={(e) => set('note', e.target.value)}
                      aria-invalid={!!err('note')}
                      className={`${inputCls(err('note'))} h-auto py-3.5 resize-none leading-relaxed`}
                      placeholder="Tell the organisers about your practice and why this call fits you."
                    />
                    <FieldError id="ap-note-err" msg={err('note')} />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="flex items-start gap-3 cursor-pointer select-none">
                      <input type="checkbox" checked={v.consent} onChange={(e) => set('consent', e.target.checked)} aria-invalid={!!err('consent')} className="mt-1 w-4 h-4 accent-[#904528]" />
                      <span className="text-[13.5px] leading-relaxed text-[#5C534D]">{cms('text35', "I agree to share these details with ")}{opp.organiser}{cms('text36', " for this application.")}</span>
                    </label>
                    <FieldError id="ap-consent-err" msg={err('consent')} />
                  </div>
                </div>

                {serverError && (
                  <p role="alert" className="mt-6 rounded-2xl border border-[#B4362F]/30 bg-[#FDF3F1] px-4 py-3 text-sm text-[#B4362F]">
                    {serverError}
                  </p>
                )}
                <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-[12.5px] text-[#8C7F76]">{cms('text37', "Free to apply · We never sell your data")}</p>
                  <button
                    type="submit"
                    disabled={status === 'sending'}
                    className="group inline-flex items-center justify-center gap-3 h-14 px-9 rounded-full bg-[#904528] text-white text-sm font-semibold tracking-wide shadow-[0_16px_32px_-14px_rgba(144,69,40,0.75)] hover:bg-[#7b381e] disabled:opacity-80 disabled:cursor-wait transition-colors cursor-pointer"
                  >
                    {status === 'sending' ? 'Sending…' : 'Send application'}
                    {status !== 'sending' && (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
