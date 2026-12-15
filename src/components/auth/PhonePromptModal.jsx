import { useState } from 'react'
import { useAuth } from '../../context/useAuth'

/**
 * Prompts logged-in users who do not have a phone number saved yet
 * (including after signup auto-login or manual login) to save their contact number.
 */
export default function PhonePromptModal() {
  const { ready, isLoggedIn, phone, user, savePhone } = useAuth()
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!ready || !isLoggedIn || phone) return null

  async function submit(e) {
    e.preventDefault()
    const clean = value.replace(/[\s()-]/g, '')
    if (!/^\+?\d{10,15}$/.test(clean)) {
      setError('Enter a valid 10 to 15 digit phone number.')
      return
    }
    setError('')
    setBusy(true)
    try {
      await savePhone(clean)
      setValue('')
    } catch (err) {
      setError(err.message || 'Could not save phone number.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="phone-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4 backdrop-blur-[2px]"
    >
      <div className="w-full max-w-md rounded-3xl border border-[#E8DDCF] bg-[#FFFDF9] p-6 sm:p-7 shadow-2xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#904528]">
          Profile verification required
        </p>
        <h2 id="phone-modal-title" className="mt-1.5 font-master-heading text-2xl text-[#1C1613]">
          Add your phone number
        </h2>
        <p className="mt-2 text-[14px] text-[#6B615B] leading-relaxed">
          Hi {user?.name || 'there'}, please add your contact phone number to complete your Kala Ka Kissa profile for orders, delivery updates, and request verification.
        </p>

        <form onSubmit={submit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="modal-phone-input" className="block text-[12px] font-semibold uppercase tracking-wide text-[#6B615B] mb-1.5">
              Mobile / Phone Number *
            </label>
            <input
              id="modal-phone-input"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              autoFocus
              placeholder="e.g. 9876543210"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="w-full rounded-xl border border-[#DED4C5] bg-white px-3.5 py-2.5 text-[15px] text-[#1C1613] focus:outline-none focus:border-[#904528]"
            />
          </div>

          {error && (
            <p role="alert" className="text-[13px] font-medium text-[#B4362F]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full h-12 rounded-full bg-[#904528] text-white text-[14px] font-semibold hover:bg-[#7b381e] disabled:opacity-60 transition cursor-pointer"
          >
            {busy ? 'Saving…' : 'Save & Continue'}
          </button>
        </form>
      </div>
    </div>
  )
}
