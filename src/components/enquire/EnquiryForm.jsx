import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap } from '../../animations'
import { canvasTextureStyle } from '../../constants/canvasTexture'
import { CONTACT, ENQUIRY_ROLES, ENQUIRY_TOPICS } from '../../constants/contact'
import { submitEnquiry } from '../../api/forms'
import { useSection } from '../../context/useSiteContent'

const EMPTY = { name: '', email: '', phone: '', role: '', topic: '', message: '', consent: false }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_RE = /^[+\d][\d\s-]{7,15}$/
const MAX_MESSAGE = 1000

function validate(v) {
  const e = {}
  if (v.name.trim().length < 2) e.name = 'Please enter your full name.'
  if (!EMAIL_RE.test(v.email.trim())) e.email = 'Please enter a valid email address.'
  if (v.phone.trim() && !PHONE_RE.test(v.phone.trim())) e.phone = 'Please enter a valid phone number.'
  if (!v.role) e.role = 'Please tell us who you are.'
  if (!v.topic) e.topic = 'Please choose what your enquiry is about.'
  if (v.message.trim().length < 10) e.message = 'Please write a short message (at least 10 characters).'
  if (!v.consent) e.consent = 'Please agree so we can reply to you.'
  return e
}

const Icon = ({ children, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
)

const whatsappDigits = String(CONTACT.whatsappNumber || CONTACT.phoneHref || CONTACT.phone || '').replace(/\D/g, '')

const DETAILS = [
  {
    label: 'Email us',
    value: CONTACT.email,
    href: `mailto:${CONTACT.email}`,
    icon: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2.5" />
        <path d="m4 7 8 6 8-6" />
      </>
    ),
  },
  {
    label: 'Call us',
    value: CONTACT.phone,
    href: `tel:${CONTACT.phoneHref}`,
    icon: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />,
  },
  ...(whatsappDigits
    ? [
        {
          label: 'WhatsApp',
          value: CONTACT.phone,
          href: `https://wa.me/${whatsappDigits}`,
          external: true,
          icon: (
            <>
              <path d="M20 11.5a8.5 8.5 0 0 1-12.4 7.5L3 20.5l1.5-4.4A8.5 8.5 0 1 1 20 11.5Z" />
              <path d="M9.5 9.2c.2-.4.4-.4.6-.4h.5c.2 0 .4.1.5.4l.7 1.6c.1.2.1.4 0 .6l-.4.5c-.1.1-.2.3 0 .5.4.7 1.1 1.4 1.8 1.8.2.1.4.1.5 0l.6-.4c.2-.1.4-.1.6 0l1.5.7c.3.1.4.3.4.5 0 .6-.4 1.2-1 1.4-.5.2-1.2.2-2.2-.2-1.8-.7-3.4-2.3-4.1-4.1-.4-1-.4-1.7-.2-2.2Z" />
            </>
          ),
        },
      ]
    : []),
  {
    label: 'Visit us',
    value: CONTACT.location,
    href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.location)}`,
    external: true,
    wrap: true,
    icon: (
      <>
        <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
        <circle cx="12" cy="9.5" r="2.5" />
      </>
    ),
  },
  {
    label: 'Watch us',
    value: CONTACT.youtubeLabel,
    href: CONTACT.youtube,
    external: true,
    icon: (
      <>
        <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
        <path d="m10.5 9.5 4 2.5-4 2.5v-5Z" fill="currentColor" />
      </>
    ),
  },
  {
    label: 'Instagram',
    value: CONTACT.instagramLabel,
    href: CONTACT.instagram,
    external: true,
    icon: (
      <>
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
      </>
    ),
  },
  {
    label: 'Facebook',
    value: CONTACT.facebookLabel,
    href: CONTACT.facebook,
    external: true,
    icon: <path d="M14 8.5h2.5V5H14a3.5 3.5 0 0 0-3.5 3.5V11H8v3.5h2.5V21H14v-6.5h2.5L17 11h-3V9a.5.5 0 0 1 .5-.5Z" />,
  },
  {
    label: 'Working hours',
    value: CONTACT.hours,
    icon: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.5V12l3 2" />
      </>
    ),
  },
]

function FieldError({ id, msg }) {
  if (!msg) return null
  return (
    <p id={id} role="alert" className="mt-1.5 flex items-center gap-1.5 font-master-body text-xs text-[#B4362F]">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v5M12 16.5v.01" />
      </svg>
      {msg}
    </p>
  )
}

const labelCls = 'block mb-2 font-master-body text-[11px] font-bold tracking-[0.18em] uppercase text-[#4F4640]'
const inputCls = (err) =>
  `w-full h-[52px] px-4 rounded-2xl bg-[#FAF6F0] border font-master-body text-[15px] text-[#221C19] placeholder:text-[#ADA29A] outline-none transition-all duration-200 focus:bg-white focus:border-[#904528] focus:ring-4 focus:ring-[#904528]/10 ${
    err ? 'border-[#B4362F]/70 bg-[#FDF3F1]' : 'border-[#E6DDD0] hover:border-[#D4C7B6]'
  }`

/**
 * Enquire page — the full enquiry form.
 * Anchor: #enquiry-form. `?topic=<ENQUIRY_TOPICS value>` preselects the topic chip,
 * e.g. /enquire?topic=Events%20%26%20workshops#enquiry-form
 */
export default function EnquiryForm() {
  const cms = useSection('page-enquire-enquiry-form')
  const sectionRef = useRef(null)
  const [searchParams] = useSearchParams()
  const rawTopic = searchParams.get('topic')
  const paramTopic = ENQUIRY_TOPICS.includes(rawTopic) ? rawTopic : ''
  const [values, setValues] = useState(() => ({ ...EMPTY, topic: paramTopic }))
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | sent
  const [serverError, setServerError] = useState('')
  const [reference, setReference] = useState('')

  // A topic card was clicked while already on this page → switch the selected chip
  const [syncedTopic, setSyncedTopic] = useState(paramTopic)
  if (paramTopic !== syncedTopic) {
    setSyncedTopic(paramTopic)
    if (paramTopic) {
      setValues((v) => ({ ...v, topic: paramTopic }))
      setErrors((e) => ({ ...e, topic: undefined }))
      setStatus((s) => (s === 'sent' ? 'idle' : s))
    }
  }

  const set = (field, value) => {
    const next = { ...values, [field]: value }
    setValues(next)
    if (touched[field]) setErrors(validate(next))
  }
  const blur = (field) => {
    setTouched((t) => ({ ...t, [field]: true }))
    setErrors(validate(values))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const v = validate(values)
    setErrors(v)
    setTouched(Object.fromEntries(Object.keys(EMPTY).map((k) => [k, true])))
    if (Object.keys(v).length) {
      // Wait for React to render the error state, then focus the first invalid field
      requestAnimationFrame(() => sectionRef.current?.querySelector('[aria-invalid="true"]')?.focus())
      return
    }
    setStatus('sending')
    setServerError('')
    try {
      // POST /api/enquiries → appears in Admin → Enquiries
      const result = await submitEnquiry(values)
      setReference(result.reference || '')
      setStatus('sent')
    } catch (error) {
      setServerError(error.message)
      setStatus('idle')
    }
  }

  const reset = () => {
    setValues({ ...EMPTY, topic: paramTopic })
    setErrors({})
    setTouched({})
    setStatus('idle')
    setServerError('')
    setReference('')
  }

  const err = (f) => (touched[f] ? errors[f] : undefined)

  useGSAP(
    () => {
      const st = { trigger: sectionRef.current, start: 'top 72%' }
      gsap.from('.eq-line', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, scrollTrigger: st })
      gsap.from('.eq-fade', { y: 24, opacity: 0, duration: 0.9, stagger: 0.08, delay: 0.25, ease: 'power3.out', scrollTrigger: st })
      gsap.from('.eq-card', { y: 70, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.eq-card', start: 'top 85%' } })
      gsap.from('.eq-field', {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.06,
        delay: 0.3,
        ease: 'power2.out',
        scrollTrigger: { trigger: '.eq-card', start: 'top 85%' },
      })
    },
    { scope: sectionRef }
  )

  return (
    <section
      id="enquiry-form"
      ref={sectionRef}
      className="relative w-full overflow-x-clip text-[#221C19] py-20 sm:py-28 md:py-32 scroll-mt-20"
      style={canvasTextureStyle}
    >
      <div className="relative w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
        {/* ================= Left: intro + details ================= */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 self-start">
          <div className="eq-fade flex items-center gap-4 mb-6 sm:mb-8">
            <span className="w-10 sm:w-14 h-[1.5px] bg-[#904528]" />
            <span className="font-master-body text-[11px] sm:text-xs font-semibold tracking-[0.32em] uppercase text-[#904528]">
              {cms('text01', "Write to us")}
              <span className="ml-2 normal-case tracking-normal italic font-master-heading font-medium text-[#6B615B] text-sm">
                {cms('text02', "— the form")}
              </span>
            </span>
          </div>

          <h2 className="font-master-heading font-normal text-[#1C1613] tracking-[-0.02em] leading-[0.98] text-[2.75rem] sm:text-6xl lg:text-[3.1rem] xl:text-[4.1rem]">
            <span className="block overflow-hidden pb-[0.08em]">
              <span className="eq-line block">{cms('text03', "Tell us your")}</span>
            </span>
            <span className="block overflow-hidden pb-[0.08em] pl-[0.6em]">
              <span className="eq-line block">
                <span className="italic font-medium text-[#904528]">{cms('text04', "kissa")}</span>
                <span className="text-[#D48D3B]">.</span>
              </span>
            </span>
          </h2>

          <p className="eq-fade mt-6 max-w-md font-master-body text-[15px] sm:text-base leading-relaxed text-[#5C534D]">
            {cms('text05', "Buying a painting, commissioning a piece, hosting a workshop or partnering with us — tell us a little, and the right person from our team will get back to you.")}
          </p>

          <ul className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            {DETAILS.map((d) => {
              const content = (
                <>
                  <span className="shrink-0 grid place-items-center w-11 h-11 rounded-full bg-[#904528]/10 text-[#904528] transition-colors duration-300 group-hover:bg-[#904528] group-hover:text-white">
                    <Icon>{d.icon}</Icon>
                  </span>
                  <span className="min-w-0">
                    <span className="block font-master-body text-[10px] font-bold tracking-[0.2em] uppercase text-[#9E948D]">{d.label}</span>
                    <span className={`block font-master-body text-[15px] font-medium text-[#221C19] ${d.wrap ? 'leading-snug' : 'truncate'}`}>{d.value}</span>
                  </span>
                </>
              )
              return (
                <li key={d.label} className="eq-fade">
                  {d.href ? (
                    <a href={d.href} {...(d.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="group flex items-center gap-4 p-3 pr-5 rounded-2xl hover:bg-[#FFFDF9]/80 transition-colors">
                      {content}
                    </a>
                  ) : (
                    <div className="group flex items-center gap-4 p-3 pr-5">{content}</div>
                  )}
                </li>
              )
            })}
          </ul>

          <p className="eq-fade mt-8 inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#FFFDF9]/80 border border-[#E8DDCF] font-master-body text-[13px] text-[#4F4640]">
            <span className="w-2 h-2 rounded-full bg-[#3E9B5B] animate-pulse" />
            {CONTACT.responseTime}
          </p>
        </div>

        {/* ================= Right: form card ================= */}
        <div className="lg:col-span-7">
          <div className="eq-card relative rounded-[30px] bg-[#FFFDF9] border border-[#E8DDCF] shadow-[0_40px_80px_-45px_rgba(34,28,25,0.55)] p-6 sm:p-9 lg:p-10">
            {status === 'sent' ? (
              <div className="flex flex-col items-center text-center py-12 sm:py-20" role="status" aria-live="polite">
                <span className="grid place-items-center w-20 h-20 rounded-full bg-[#904528] text-white shadow-[0_18px_40px_-14px_rgba(144,69,40,0.7)]">
                  <Icon size={34}>
                    <path d="m5 12.5 4.5 4.5L19 7.5" />
                  </Icon>
                </span>
                <h3 className="mt-7 font-master-heading text-[2.2rem] sm:text-5xl leading-tight text-[#1C1613]">
                  {cms('text06', "Thank you, ")}<span className="italic text-[#904528]">{values.name.trim().split(' ')[0]}</span>.
                </h3>
                <p className="mt-3 max-w-sm font-master-body text-[15px] leading-relaxed text-[#5C534D]">
                  {cms('text07', "Your enquiry about ")}<span className="font-semibold text-[#221C19]">{values.topic.toLowerCase()}</span>{cms('text08', " has reached us. We'll reply to ")}<span className="font-semibold text-[#221C19]">{values.email}</span>{cms('text09', " within 1–2 working days.")}
                </p>
                {reference && (
                  <p className="mt-3 font-master-body text-xs text-[#8C7F76]">
                    Reference: <span className="font-semibold text-[#4F4640] break-all">{reference}</span>
                  </p>
                )}
                <button
                  type="button"
                  onClick={reset}
                  className="mt-8 inline-flex items-center h-12 px-7 rounded-full border border-[#221C19]/20 font-master-body text-[13px] font-semibold text-[#221C19] hover:bg-[#221C19] hover:text-white transition-colors cursor-pointer"
                >
                  {cms('text10', "Send another enquiry")}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate aria-label="Enquiry form">
                <div className="eq-field flex items-center justify-between gap-4 pb-6 mb-7 border-b border-[#EDE6DA]">
                  <div>
                    <h3 className="font-master-heading text-2xl sm:text-[1.75rem] text-[#1C1613]">{cms('text11', "Send an enquiry")}</h3>
                    <p className="mt-1 font-master-body text-[13px] text-[#8C7F76]">
                      {cms('text12', "Fields marked ")}<span className="text-[#904528]">*</span>{cms('text13', " are required.")}
                    </p>
                  </div>
                  <span className="hidden sm:grid place-items-center w-12 h-12 rounded-full bg-[#F5EFE6] text-[#904528]">
                    <Icon size={20}>
                      <path d="M4 12 20 4l-4 16-4-6-8-2Z" />
                    </Icon>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-5">
                  {/* Name */}
                  <div className="eq-field">
                    <label htmlFor="eq-name" className={labelCls}>
                      {cms('text14', "Full name ")}<span className="text-[#904528]">*</span>
                    </label>
                    <input
                      id="eq-name"
                      type="text"
                      autoComplete="name"
                      placeholder="e.g. Ananya Sharma"
                      value={values.name}
                      onChange={(e) => set('name', e.target.value)}
                      onBlur={() => blur('name')}
                      aria-invalid={!!err('name')}
                      aria-describedby={err('name') ? 'eq-name-err' : undefined}
                      className={inputCls(err('name'))}
                    />
                    <FieldError id="eq-name-err" msg={err('name')} />
                  </div>

                  {/* Email */}
                  <div className="eq-field">
                    <label htmlFor="eq-email" className={labelCls}>
                      {cms('text15', "Email ")}<span className="text-[#904528]">*</span>
                    </label>
                    <input
                      id="eq-email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={values.email}
                      onChange={(e) => set('email', e.target.value)}
                      onBlur={() => blur('email')}
                      aria-invalid={!!err('email')}
                      aria-describedby={err('email') ? 'eq-email-err' : undefined}
                      className={inputCls(err('email'))}
                    />
                    <FieldError id="eq-email-err" msg={err('email')} />
                  </div>

                  {/* Phone */}
                  <div className="eq-field">
                    <label htmlFor="eq-phone" className={labelCls}>
                      {cms('text16', "Phone ")}<span className="normal-case tracking-normal font-medium text-[#9E948D]">{cms('text17', "(optional)")}</span>
                    </label>
                    <input
                      id="eq-phone"
                      type="tel"
                      autoComplete="tel"
                      inputMode="tel"
                      placeholder="+91 98xxx xxxxx"
                      value={values.phone}
                      onChange={(e) => set('phone', e.target.value)}
                      onBlur={() => blur('phone')}
                      aria-invalid={!!err('phone')}
                      aria-describedby={err('phone') ? 'eq-phone-err' : undefined}
                      className={inputCls(err('phone'))}
                    />
                    <FieldError id="eq-phone-err" msg={err('phone')} />
                  </div>

                  {/* Role */}
                  <div className="eq-field">
                    <label htmlFor="eq-role" className={labelCls}>
                      {cms('text18', "I am a ")}<span className="text-[#904528]">*</span>
                    </label>
                    <div className="relative">
                      <select
                        id="eq-role"
                        value={values.role}
                        onChange={(e) => set('role', e.target.value)}
                        onBlur={() => blur('role')}
                        aria-invalid={!!err('role')}
                        aria-describedby={err('role') ? 'eq-role-err' : undefined}
                        className={`${inputCls(err('role'))} appearance-none pr-11 cursor-pointer ${values.role ? '' : 'text-[#ADA29A]'}`}
                      >
                        <option value="" disabled>
                          {cms('text19', "Select one")}
                        </option>
                        {ENQUIRY_ROLES.map((r) => (
                          <option key={r} value={r} className="text-[#221C19]">
                            {r}
                          </option>
                        ))}
                      </select>
                      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#8C7F76]">
                        <Icon size={16}>
                          <path d="m6 9 6 6 6-6" />
                        </Icon>
                      </span>
                    </div>
                    <FieldError id="eq-role-err" msg={err('role')} />
                  </div>

                  {/* Topic chips */}
                  <fieldset className="eq-field sm:col-span-2" aria-describedby={err('topic') ? 'eq-topic-err' : undefined}>
                    <legend className={labelCls}>
                      {cms('text20', "Enquiry about ")}<span className="text-[#904528]">*</span>
                    </legend>
                    <div className="flex flex-wrap gap-2">
                      {ENQUIRY_TOPICS.map((t) => {
                        const active = values.topic === t
                        return (
                          <label
                            key={t}
                            className={`relative inline-flex items-center gap-2 h-10 px-4 rounded-full border font-master-body text-[13px] font-medium cursor-pointer select-none transition-all duration-200 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-[#904528]/15 ${
                              active
                                ? 'bg-[#221C19] border-[#221C19] text-white'
                                : 'bg-[#FAF6F0] border-[#E6DDD0] text-[#4F4640] hover:border-[#904528]/50 hover:text-[#221C19]'
                            }`}
                          >
                            <input
                              type="radio"
                              name="eq-topic"
                              value={t}
                              checked={active}
                              onChange={() => {
                                set('topic', t)
                                setTouched((x) => ({ ...x, topic: true }))
                                setErrors(validate({ ...values, topic: t }))
                              }}
                              className="sr-only"
                            />
                            {active && (
                              <Icon size={14}>
                                <path d="m5 12.5 4.5 4.5L19 7.5" />
                              </Icon>
                            )}
                            {t}
                          </label>
                        )
                      })}
                    </div>
                    <FieldError id="eq-topic-err" msg={err('topic')} />
                  </fieldset>

                  {/* Message */}
                  <div className="eq-field sm:col-span-2">
                    <div className="flex items-end justify-between">
                      <label htmlFor="eq-message" className={labelCls}>
                        {cms('text21', "Your message ")}<span className="text-[#904528]">*</span>
                      </label>
                      <span className={`mb-2 font-master-body text-[11px] tabular-nums ${values.message.length > MAX_MESSAGE * 0.9 ? 'text-[#904528]' : 'text-[#ADA29A]'}`}>
                        {values.message.length} / {MAX_MESSAGE}
                      </span>
                    </div>
                    <textarea
                      id="eq-message"
                      rows={5}
                      maxLength={MAX_MESSAGE}
                      placeholder="Tell us what you're looking for — artwork, dates, budget, or anything that helps."
                      value={values.message}
                      onChange={(e) => set('message', e.target.value)}
                      onBlur={() => blur('message')}
                      aria-invalid={!!err('message')}
                      aria-describedby={err('message') ? 'eq-message-err' : undefined}
                      className={`${inputCls(err('message'))} h-auto py-3.5 resize-none leading-relaxed`}
                    />
                    <FieldError id="eq-message-err" msg={err('message')} />
                  </div>

                  {/* Consent */}
                  <div className="eq-field sm:col-span-2">
                    <label className="flex items-start gap-3 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={values.consent}
                        onChange={(e) => {
                          set('consent', e.target.checked)
                          setTouched((x) => ({ ...x, consent: true }))
                          setErrors(validate({ ...values, consent: e.target.checked }))
                        }}
                        aria-invalid={!!err('consent')}
                        className="peer sr-only"
                      />
                      <span
                        className={`mt-0.5 shrink-0 grid place-items-center w-5 h-5 rounded-md border transition-colors peer-focus-visible:ring-4 peer-focus-visible:ring-[#904528]/15 ${
                          values.consent ? 'bg-[#904528] border-[#904528] text-white' : err('consent') ? 'border-[#B4362F] bg-white' : 'border-[#CFC3B4] bg-white'
                        }`}
                      >
                        {values.consent && (
                          <Icon size={13}>
                            <path d="m5 12.5 4.5 4.5L19 7.5" />
                          </Icon>
                        )}
                      </span>
                      <span className="font-master-body text-[13px] leading-relaxed text-[#5C534D]">
                        {cms('text22', "I agree that Kala Ka Kissa may use these details to respond to my enquiry.")}
                      </span>
                    </label>
                    <FieldError id="eq-consent-err" msg={err('consent')} />
                  </div>
                </div>

                {serverError && (
                  <p role="alert" className="mt-6 rounded-2xl border border-[#B4362F]/30 bg-[#FDF3F1] px-4 py-3 font-master-body text-sm text-[#B4362F]">
                    {serverError}
                  </p>
                )}

                {/* Submit */}
                <div className="eq-field mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="inline-flex items-center gap-2 font-master-body text-xs text-[#8C7F76]">
                    <Icon size={14}>
                      <rect x="5" y="11" width="14" height="9" rx="2" />
                      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                    </Icon>
                    {cms('text23', "Your details stay private. We never share them.")}
                  </p>
                  <button
                    type="submit"
                    disabled={status === 'sending'}
                    className="group shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-3 h-14 px-9 rounded-full bg-[#904528] text-white font-master-body text-sm font-semibold tracking-wide shadow-[0_16px_32px_-14px_rgba(144,69,40,0.75)] hover:bg-[#7b381e] disabled:opacity-80 disabled:cursor-wait transition-colors duration-300 cursor-pointer"
                  >
                    {status === 'sending' ? (
                      <>
                        <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                        {cms('text24', "Sending…")}
                      </>
                    ) : (
                      <>
                        {cms('text25', "Send enquiry")}
                        <span className="transition-transform duration-300 group-hover:translate-x-1">
                          <Icon size={16}>
                            <path d="M5 12h14M13 6l6 6-6 6" />
                          </Icon>
                        </span>
                      </>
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
