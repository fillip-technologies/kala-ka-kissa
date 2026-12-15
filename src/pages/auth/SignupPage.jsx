import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { AuthField, AuthLayout } from '../../components/auth'
import { useAuth } from '../../context/useAuth'
import potteryImg from '../../assets/home/pottery.jpg'
import musicImg from '../../assets/home/music.jpg'
import singingImg from '../../assets/home/singhing.jpg'
import { useSection } from '../../context/useSiteContent'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_RE = /^\+?\d{10,15}$/
const IMAGES = [{ src: musicImg }, { src: potteryImg }, { src: singingImg }]

const ROLES = [
  { key: 'buyer', label: 'Art lover' },
  { key: 'artist', label: 'Artist' },
  { key: 'organiser', label: 'Organiser' },
]

// 0–4: length, number, mixed case, symbol
const strengthOf = (pw) =>
  (pw.length >= 8) + /\d/.test(pw) + (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) + /[^A-Za-z0-9]/.test(pw)
const STRENGTH = [
  { label: 'Too short', color: '#B4362F' },
  { label: 'Weak', color: '#B4362F' },
  { label: 'Okay', color: '#D48D3B' },
  { label: 'Good', color: '#3E9B5B' },
  { label: 'Strong', color: '#2F7A47' },
]

function validate(v) {
  const e = {}
  if (v.name.trim().length < 2) e.name = 'Enter your full name.'
  if (!EMAIL_RE.test(v.email.trim())) e.email = 'Enter a valid email address.'
  if (!PHONE_RE.test((v.phone || '').replace(/[\s()-]/g, ''))) e.phone = 'Enter a valid 10–15 digit phone number.'
  if (v.password.length < 8) e.password = 'Use at least 8 characters.'
  else if (!/\d/.test(v.password)) e.password = 'Add at least one number.'
  if (!v.agree) e.agree = 'Please accept the terms to continue.'
  return e
}

/**
 * Sign up (/signup). Asks who the visitor is (art lover / artist / organiser)
 * so the right tools can be shown later. Returns to location.state.from afterwards.
 */
export default function SignupPage() {
  const t = useSection('page-signup-signup-page')
  const { isLoggedIn, signUp } = useAuth()
  const location = useLocation()
  const from = location.state?.from || '/'

  const [v, setV] = useState({ name: '', email: '', phone: '', password: '', role: 'buyer', agree: false })
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const [pendingMessage, setPendingMessage] = useState('')

  if (isLoggedIn) return <Navigate to={from} replace />

  const set = (k, val) => {
    const next = { ...v, [k]: val }
    setV(next)
    if (submitted) setErrors(validate(next))
  }

  const submit = async (e) => {
    e.preventDefault()
    setSubmitted(true)
    const errs = validate(v)
    setErrors(errs)
    setFormError('')
    if (Object.keys(errs).length) return
    setBusy(true)
    try {
      const result = await signUp(v)
      // Artists/organisers redirect directly to Vendor Admin Panel for mandatory KYC & verification.
      if (result.redirectToAdmin) {
        window.location.assign(result.redirectToAdmin)
        return
      }
      if (result.pending) {
        setPendingMessage(result.message)
        setBusy(false)
      }
    } catch (err) {
      setFormError(err.message || 'Something went wrong. Please try again.')
      setBusy(false)
    }
  }

  const score = v.password ? strengthOf(v.password) : 0
  const strength = STRENGTH[v.password.length < 8 ? 0 : score]

  return (
    <AuthLayout
      active="signup"
      from={from}
      eyebrow="Join us"
      eyebrowNote="it's free"
      title={{ top: 'Start your', before: 'own ', em: 'kissa' }}
      copy="Create an account to save the paintings you love, check out faster — or share your own work with people who care about it."
      points={['Save paintings', 'Faster checkout', 'Sell your work']}
      images={IMAGES}
    >
      {pendingMessage ? (
        <div role="status">
          <h2 className="font-master-heading text-3xl text-[#1C1613]">
            Account created<span className="text-[#D48D3B]">.</span>
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#6B615B]">
            {pendingMessage} You can log in as{' '}
            <span className="font-semibold text-[#221C19]">{v.email.trim()}</span> once your account is approved.
          </p>
          <Link to="/login" state={{ from }} className="mt-8 inline-block text-[14px] font-semibold text-[#904528] hover:underline underline-offset-4">
            {t('text01', 'Go to login')} →
          </Link>
        </div>
      ) : (
      <form onSubmit={submit} noValidate className="space-y-8">
        {/* Role */}
        <fieldset className="au-in">
          <legend className="mb-3 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#6B615B]">{t('text02', "I'm joining as")}</legend>
          <div className="flex flex-wrap gap-2">
            {ROLES.map((r) => {
              const active = v.role === r.key
              return (
                <label
                  key={r.key}
                  className={`inline-flex items-center gap-2 h-10 px-5 rounded-full border text-[13.5px] font-medium cursor-pointer select-none transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-[#904528]/15 ${
                    active ? 'bg-[#221C19] border-[#221C19] text-white' : 'bg-transparent border-[#D9CFC1] text-[#4F4640] hover:border-[#904528]/60 hover:text-[#221C19]'
                  }`}
                >
                  <input type="radio" name="role" value={r.key} checked={active} onChange={() => set('role', r.key)} className="sr-only" />
                  {r.label}
                </label>
              )
            })}
          </div>
        </fieldset>

        <AuthField
          className="au-in"
          id="su-name"
          label="Full name"
          autoComplete="name"
          placeholder="e.g. Ananya Sharma"
          value={v.name}
          onChange={(e) => set('name', e.target.value)}
          error={errors.name}
        />
        <AuthField
          className="au-in"
          id="su-email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={v.email}
          onChange={(e) => set('email', e.target.value)}
          error={errors.email}
        />
        <AuthField
          className="au-in"
          id="su-phone"
          label="Phone number *"
          type="tel"
          autoComplete="tel"
          placeholder="e.g. 9876543210"
          value={v.phone}
          onChange={(e) => set('phone', e.target.value)}
          error={errors.phone}
        />
        <div className="au-in">
          <AuthField
            id="su-password"
            label="Password"
            type="password"
            autoComplete="new-password"
            placeholder="8+ characters, incl. a number"
            value={v.password}
            onChange={(e) => set('password', e.target.value)}
            error={errors.password}
          />
          {v.password && !errors.password && (
            <div className="mt-2.5 flex items-center gap-3" aria-live="polite">
              <div className="flex-1 grid grid-cols-4 gap-1">
                {[1, 2, 3, 4].map((i) => (
                  <span key={i} className="h-[3px] rounded-full transition-colors" style={{ background: i <= Math.max(score, 1) ? strength.color : '#E8E0D4' }} />
                ))}
              </div>
              <span className="text-[12px] font-semibold" style={{ color: strength.color }}>
                {strength.label}
              </span>
            </div>
          )}
        </div>

        <div className="au-in">
          <label className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-[#4F4640] cursor-pointer select-none">
            <input type="checkbox" checked={v.agree} onChange={(e) => set('agree', e.target.checked)} className="mt-1 w-4 h-4 accent-[#904528]" aria-invalid={!!errors.agree} />
            <span>
              {t('text03', "I agree to the ")}<span className="font-semibold text-[#221C19] underline underline-offset-4">{t('text04', "Terms")}</span>{t('text05', " and")}{' '}
              <span className="font-semibold text-[#221C19] underline underline-offset-4">{t('text06', "Privacy Policy")}</span>.
            </span>
          </label>
          {errors.agree && (
            <p role="alert" className="mt-1.5 text-[12.5px] text-[#B4362F]">
              {errors.agree}
            </p>
          )}
        </div>

        {formError && (
          <p role="alert" className="text-[13.5px] text-[#B4362F]">
            {formError}{' '}
            <Link to="/login" state={{ from }} className="font-semibold underline underline-offset-4">
              {t('text07', "Log in")}
            </Link>
          </p>
        )}

        <div className="au-in">
          <button
            type="submit"
            disabled={busy}
            className="group w-full inline-flex items-center justify-center gap-3 h-14 rounded-full bg-[#904528] text-white text-[14px] font-semibold tracking-wide shadow-[0_14px_28px_-14px_rgba(144,69,40,0.8)] hover:bg-[#7b381e] disabled:opacity-75 disabled:cursor-wait transition-colors cursor-pointer"
          >
            {busy ? 'Creating account…' : 'Create account'}
            {!busy && (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            )}
          </button>
          <p className="mt-6 text-center text-[14px] text-[#6B615B]">
            {t('text08', "Already have an account?")}{' '}
            <Link to="/login" state={{ from }} className="font-semibold text-[#221C19] underline decoration-[#D48D3B] decoration-2 underline-offset-[6px] hover:text-[#904528]">
              {t('text09', "Log in")}
            </Link>
          </p>
        </div>
      </form>
      )}
    </AuthLayout>
  )
}
