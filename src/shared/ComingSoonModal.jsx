import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { COMING_SOON_EVENT as EVENT } from './comingSoon'

/** Pop-up shown on "Buy now" while online checkout is not live yet. */
export default function ComingSoonModal() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onOpen = () => setOpen(true)
    window.addEventListener(EVENT, onOpen)
    return () => window.removeEventListener(EVENT, onOpen)
  }, [])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[80] grid place-items-center p-4 font-master-body" role="dialog" aria-modal="true" aria-labelledby="coming-soon-title">
      <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="absolute inset-0 bg-[#221C19]/55 backdrop-blur-[2px] cursor-default" />
      <div className="relative w-full max-w-[420px] rounded-3xl bg-[#FFFDF9] border border-[#E8DDCF] shadow-[0_30px_80px_-25px_rgba(34,28,25,0.6)] p-7 sm:p-8 text-center">
        <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="absolute top-3 right-4 text-2xl leading-none text-[#8C7F76] hover:text-[#221C19] cursor-pointer">×</button>
        <div className="mx-auto mb-4 grid place-items-center w-14 h-14 rounded-full bg-[#F3E7DE] text-[#904528]">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M6 7h12l-1 13H7L6 7Z" />
            <path d="M9 7a3 3 0 0 1 6 0" />
          </svg>
        </div>
        <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#904528]">Coming soon</p>
        <h2 id="coming-soon-title" className="mt-2 text-[24px] sm:text-[26px] font-semibold text-[#221C19] leading-tight">
          Online shopping is on its way
        </h2>
        <p className="mt-3 text-[14.5px] text-[#5E524B] leading-relaxed">
          We're putting the finishing touches on checkout. Until then, send us an enquiry and we'll help you buy this piece directly.
        </p>
        <div className="mt-6 grid grid-cols-2 gap-2">
          <button type="button" onClick={() => setOpen(false)} className="h-11 rounded-full border border-[#E0D5C7] text-[13.5px] font-semibold text-[#221C19] hover:border-[#904528] hover:text-[#904528] cursor-pointer">
            Keep browsing
          </button>
          <Link to="/enquire?topic=Buying%20artwork#enquiry-form" onClick={() => setOpen(false)} className="h-11 grid place-items-center rounded-full bg-[#904528] text-[13.5px] font-semibold text-white hover:bg-[#7b381e]">
            Enquire to buy
          </Link>
        </div>
      </div>
    </div>
  )
}
