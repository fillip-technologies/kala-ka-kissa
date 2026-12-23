import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { AuthField, AuthLayout } from '../../components/auth'
import { useAuth } from '../../context/useAuth'
import paintingImg from '../../assets/home/painting.jpg'
import krishnaImg from '../../assets/home/krishna-art-painting.jpg'
import danceImg from '../../assets/home/dance.jpg'
import { useSection } from '../../context/useSiteContent'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const IMAGES = [{ src: paintingImg }, { src: krishnaImg, position: '50% 30%' }, { src: danceImg }]

const primaryBtn =
  'group w-full inline-flex items-center justify-center gap-3 h-14 rounded-full bg-[#904528] text-white text-[14px] font-semibold tracking-wide shadow-[0_14px_28px_-14px_rgba(144,69,40,0.8)] hover:bg-[#7b381e] disabled:opacity-75 disabled:cursor-wait transition-colors cursor-pointer'

const Arrow = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

/**
 * Log in (/login). "Forgot password?" swaps the form in place.
 * After logging in, returns to the page the visitor came from (location.state.from).
 */
export default function LoginPage() {
  const t = useSection('page-login-login-page')
  const { isLoggedIn, logIn, requestPasswordReset } = useAuth()
  const location = useLocation()
  const from = location.state?.from || '/'

  const [mode, setMode] = useState('login') // login | reset | reset-sent
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)

  if (isLoggedIn) return <Navigate to={from} replace />

  const submitLogin = async (e) => {
    e.preventDefault()
    const next = {}
    if (!EMAIL_RE.test(email.trim())) next.email = 'Enter a valid email address.'
    if (!password) next.password = 'Enter your password.'
    setErrors(next)
    setFormError('')
    if (Object.keys(next).length) return
    setBusy(true)
    try {
      await logIn({ email, password, remember })
    } catch (err) {
      setFormError(err.message || 'Something went wrong. Please try again.')
      setBusy(false)
    }
  }

  const submitReset = async (e) => {
    e.preventDefault()
    if (!EMAIL_RE.test(email.trim())) return setErrors({ email: 'Enter a valid email address.' })
    setErrors({})
    setBusy(true)
    await requestPasswordReset(email)
    setBusy(false)
    setMode('reset-sent')
  }

  return (
    <AuthLayout
      active="login"
      from={from}
      eyebrow="Your account"
      eyebrowNote="log in"
      title={{ top: 'Welcome back', before: 'to your ', em: 'kissa' }}
      copy="Log in to see your orders, the paintings you've saved and the work you've shared with us."
      points={['Orders', 'Saved paintings', 'Submissions']}
      images={IMAGES}
    >
      {mode === 'login' && (
        <form onSubmit={submitLogin} noValidate className="space-y-7">
          <AuthField
            className="au-in"
            id="login-email"
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
          />
          <AuthField
            className="au-in"
            id="login-password"
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="Your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            aside={
              <button
                type="button"
                onClick={() => {
                  setMode('reset')
                  setErrors({})
                  setFormError('')
                }}
                className="text-[12.5px] font-semibold text-[#904528] hover:underline underline-offset-4 cursor-pointer"
              >
                {t('text01', "Forgot password?")}
              </button>
            }
          />

          <label className="au-in flex items-center gap-2.5 text-[14px] text-[#4F4640] cursor-pointer select-none w-fit">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="w-4 h-4 accent-[#904528]" />
            {t('text02', "Keep me logged in")}
          </label>

          {formError && (
            <p role="alert" className="text-[13.5px] text-[#B4362F]">
              {formError}
            </p>
          )}

          <div className="au-in">
            <button type="submit" disabled={busy} className={primaryBtn}>
              {busy ? 'Logging in…' : 'Log in'}
              {!busy && <Arrow />}
            </button>
            <p className="mt-6 text-center text-[14px] text-[#6B615B]">
              {t('text03', "New to Kala Ka Kissa?")}{' '}
              <Link to="/signup" state={{ from }} className="font-semibold text-[#221C19] underline decoration-[#D48D3B] decoration-2 underline-offset-[6px] hover:text-[#904528]">
                {t('text04', "Create an account")}
              </Link>
            </p>
            <div className="mt-8 pt-7 border-t border-[#E6DED2]">
              <p className="text-center text-[14px] text-[#6B615B]">{t('text12', "Want to sell your work or host events?")}</p>
              {/* A plain link: registration is part of the separate /admin app. */}
              <a href="/admin/register" className="mt-3 w-full inline-flex items-center justify-center min-h-13 px-5 py-3 rounded-full border-[1.5px] border-[#904528] text-[#904528] text-[14px] font-semibold text-center hover:bg-[#904528] hover:text-white transition-colors">
                {t('text13', "Register as a vendor or artist")}
              </a>
            </div>
          </div>
        </form>
      )}

      {mode === 'reset' && (
        <div>
          <h2 className="font-master-heading text-3xl text-[#1C1613]">
            {t('text05', "Reset your password")}<span className="text-[#D48D3B]">.</span>
          </h2>
          <p className="mt-2 text-[15px] text-[#6B615B]">{t('text06', "Enter your email and we'll send you a link to set a new one.")}</p>
          <form onSubmit={submitReset} noValidate className="mt-8 space-y-8">
            <AuthField
              id="reset-email"
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
            />
            <button type="submit" disabled={busy} className={primaryBtn}>
              {busy ? 'Sending…' : 'Send reset link'}
            </button>
          </form>
          <button type="button" onClick={() => setMode('login')} className="mt-6 text-[14px] font-semibold text-[#904528] hover:underline underline-offset-4 cursor-pointer">
            {t('text07', "← Back to log in")}
          </button>
        </div>
      )}

      {mode === 'reset-sent' && (
        <div role="status">
          <h2 className="font-master-heading text-3xl text-[#1C1613]">
            {t('text08', "Check your inbox")}<span className="text-[#D48D3B]">.</span>
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#6B615B]">
            {t('text09', "If an account exists for ")}<span className="font-semibold text-[#221C19]">{email.trim()}</span>{t('text10', ", you'll get an email with a link to reset your password in a few minutes.")}
          </p>
          <button type="button" onClick={() => setMode('login')} className="mt-8 text-[14px] font-semibold text-[#904528] hover:underline underline-offset-4 cursor-pointer">
            {t('text11', "← Back to log in")}
          </button>
        </div>
      )}
    </AuthLayout>
  )
}
