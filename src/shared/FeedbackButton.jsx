import { useEffect, useState } from 'react'
import { submitEnquiry } from '../api/forms'
import { ENQUIRY_ROLES } from '../constants/contact'

const EMPTY = { name: '', email: '', role: ENQUIRY_ROLES[0], rating: 0, message: '', consent: false }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const RATING_LABELS = ['', 'Poor', 'Okay', 'Good', 'Very good', 'Loved it']

function validate(v) {
  const e = {}
  if (v.name.trim().length < 2) e.name = 'Please enter your name.'
  if (!EMAIL_RE.test(v.email.trim())) e.email = 'Please enter a valid email.'
  if (v.message.trim().length < 10) e.message = 'Please write at least 10 characters.'
  if (!v.consent) e.consent = 'Please agree so we can reply to you.'
  return e
}

const inputCls = 'w-full rounded-xl border border-[#E0D5C7] bg-white px-3.5 py-2.5 text-[14px] text-[#221C19] outline-none focus:border-[#904528] focus:ring-2 focus:ring-[#904528]/15'

/**
 * Fixed "Feedback" tab on the right edge; opens a slide-in feedback form.
 * Sent through the existing enquiry endpoint (topic "Something else", message tagged [Website feedback]),
 * so it shows up in Admin → Enquiries without any backend change.
 */
export default function FeedbackButton() {
  const [open, setOpen] = useState(false)
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [serverError, setServerError] = useState('')

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const set = (key) => (e) => {
    const value = e?.target ? (e.target.type === 'checkbox' ? e.target.checked : e.target.value) : e
    setValues((v) => ({ ...v, [key]: value }))
    setErrors((er) => ({ ...er, [key]: undefined }))
  }

  const close = () => {
    setOpen(false)
    if (status === 'sent') {
      setValues(EMPTY)
      setStatus('idle')
    }
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    const errs = validate(values)
    setErrors(errs)
    if (Object.keys(errs).length) return
    setStatus('sending')
    setServerError('')
    const rating = values.rating ? `Rating: ${values.rating}/5 (${RATING_LABELS[values.rating]})\n` : ''
    try {
      await submitEnquiry({
        name: values.name,
        email: values.email,
        phone: '',
        role: values.role,
        topic: 'Something else',
        message: `[Website feedback]\n${rating}Page: ${window.location.pathname}\n\n${values.message.trim()}`,
        consent: values.consent,
      })
      setStatus('sent')
    } catch (err) {
      setStatus('error')
      setServerError(err?.message || 'Something went wrong. Please try again.')
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Give feedback"
        className="fixed z-40 right-0 top-1/2 rounded-r-xl bg-[#904528] px-2 py-4 text-[13px] font-semibold tracking-wider text-white shadow-[0_10px_24px_-10px_rgba(144,69,40,0.8)] hover:bg-[#7b381e] hover:pr-3 transition-all cursor-pointer font-master-body"
        style={{ writingMode: 'vertical-rl', transform: 'translateY(-50%) rotate(180deg)' }}
      >
        Feedback
      </button>

      {open && (
        <div className="fixed inset-0 z-[80] font-master-body" role="dialog" aria-modal="true" aria-labelledby="feedback-title">
          <button type="button" aria-label="Close" onClick={close} className="absolute inset-0 bg-[#221C19]/45 cursor-default" />
          <div className="absolute right-0 top-0 h-full w-full sm:w-[420px] bg-[#FFFDF9] shadow-[-20px_0_60px_-20px_rgba(34,28,25,0.5)] overflow-y-auto">
            <div className="flex items-start justify-between p-6 pb-2">
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#904528]">Feedback</p>
                <h2 id="feedback-title" className="mt-1 text-[22px] font-semibold text-[#221C19]">Tell us what you think</h2>
              </div>
              <button type="button" onClick={close} aria-label="Close" className="text-2xl leading-none text-[#8C7F76] hover:text-[#221C19] cursor-pointer">×</button>
            </div>

            {status === 'sent' ? (
              <div className="p-6 text-center">
                <div className="mx-auto mb-4 grid place-items-center w-14 h-14 rounded-full bg-[#E4EFE6] text-[#2E6B3A] text-2xl">✓</div>
                <h3 className="text-[19px] font-semibold text-[#221C19]">Thank you!</h3>
                <p className="mt-2 text-[14px] text-[#5E524B]">Your feedback has reached our team. It helps us make Kala Ka Kissa better.</p>
                <button type="button" onClick={close} className="mt-6 h-11 px-8 rounded-full bg-[#904528] text-[13.5px] font-semibold text-white hover:bg-[#7b381e] cursor-pointer">Close</button>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate className="p-6 pt-3 space-y-4">
                <div>
                  <p className="mb-1.5 text-[13px] font-semibold text-[#221C19]">How was your experience?</p>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => set('rating')(n)}
                        aria-label={`${n} star${n > 1 ? 's' : ''}`}
                        className={`text-[28px] leading-none cursor-pointer transition-colors ${n <= values.rating ? 'text-[#D9A13B]' : 'text-[#E0D5C7] hover:text-[#D9A13B]/60'}`}
                      >
                        ★
                      </button>
                    ))}
                    {values.rating > 0 && <span className="ml-2 text-[13px] text-[#8C7F76]">{RATING_LABELS[values.rating]}</span>}
                  </div>
                </div>

                <label className="block">
                  <span className="mb-1.5 block text-[13px] font-semibold text-[#221C19]">Name</span>
                  <input className={inputCls} value={values.name} onChange={set('name')} autoComplete="name" />
                  {errors.name && <span className="mt-1 block text-[12px] text-[#B3261E]">{errors.name}</span>}
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-[13px] font-semibold text-[#221C19]">Email</span>
                  <input type="email" className={inputCls} value={values.email} onChange={set('email')} autoComplete="email" />
                  {errors.email && <span className="mt-1 block text-[12px] text-[#B3261E]">{errors.email}</span>}
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-[13px] font-semibold text-[#221C19]">I am a…</span>
                  <select className={inputCls} value={values.role} onChange={set('role')}>
                    {ENQUIRY_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-[13px] font-semibold text-[#221C19]">Your feedback</span>
                  <textarea rows={5} maxLength={900} className={`${inputCls} resize-none`} value={values.message} onChange={set('message')} placeholder="What did you like? What can we improve?" />
                  {errors.message && <span className="mt-1 block text-[12px] text-[#B3261E]">{errors.message}</span>}
                </label>

                <label className="flex items-start gap-2 text-[13px] text-[#5E524B]">
                  <input type="checkbox" checked={values.consent} onChange={set('consent')} className="mt-0.5 accent-[#904528]" />
                  <span>I agree that Kala Ka Kissa may contact me about this feedback.</span>
                </label>
                {errors.consent && <span className="-mt-2 block text-[12px] text-[#B3261E]">{errors.consent}</span>}

                {status === 'error' && <p className="rounded-xl bg-[#FCEDEB] px-3 py-2 text-[13px] text-[#B3261E]">{serverError}</p>}

                <button type="submit" disabled={status === 'sending'} className="w-full h-12 rounded-full bg-[#904528] text-[14px] font-semibold text-white hover:bg-[#7b381e] disabled:opacity-60 cursor-pointer">
                  {status === 'sending' ? 'Sending…' : 'Send feedback'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  )
}
