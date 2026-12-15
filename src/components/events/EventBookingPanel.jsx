import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import { bookEvent } from '../../api/eventBookings'
import { newIdempotencyKey } from '../../api/commerce'
import { Alert, btnPrimary, inputCls } from '../../pages/shop/shopShared'

const money = value => Number(value).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })

export default function EventBookingPanel({ event }) {
  const { isLoggedIn, ready } = useAuth()
  const navigate = useNavigate()
  const [quantity, setQuantity] = useState(1)
  const [mobile, setMobile] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const attempt = useRef(null)
  const remaining = Number(event.availableSeats || 0)
  const ticketPrice = Number(event.ticketPrice || 0)

  async function submit(e) {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    const body = { quantity: Number(quantity), mobile: mobile.trim(), ticketPrice: String(event.ticketPrice) }
    const signature = JSON.stringify({ id: event.id, ...body })
    if (attempt.current?.signature !== signature) attempt.current = { signature, key: newIdempotencyKey() }
    try {
      const { order } = await bookEvent(event.id, body, attempt.current.key)
      // Payment and recovery use the same order screen as artwork purchases.
      navigate(`/orders/${order.id}`, { state: { eventBooking: true } })
    } catch (err) {
      setError(err.message)
    } finally { setBusy(false) }
  }

  if (!ready) return <p className="mt-5">Checking login…</p>
  if (!isLoggedIn) return <Link to="/login" state={{ from: `/events/${event.slug}` }} className={`${btnPrimary} mt-6`}>Log in to book this event</Link>
  if (!remaining) return <p className="mt-5 font-semibold">This event is sold out or all seats are temporarily reserved.</p>
  return (
    <form onSubmit={submit} className="mt-6 space-y-4" aria-label="Book event tickets">
      <p className="text-sm text-[#6B615B]">{remaining} seats available · {ticketPrice ? `${money(ticketPrice)} per ticket (tax inclusive)` : 'Free entry'}</p>
      <label className="block text-sm">Number of tickets
        <input aria-label="Number of tickets" type="number" min="1" max={Math.min(20, remaining)} required value={quantity} onChange={e => setQuantity(e.target.value)} className={inputCls} />
      </label>
      <label className="block text-sm">Contact mobile
        <input aria-label="Booking contact mobile" type="tel" autoComplete="tel" required pattern="\+?[0-9]{10,14}" value={mobile} onChange={e => setMobile(e.target.value)} className={inputCls} />
      </label>
      <p className="font-semibold">Total: {money(ticketPrice * Number(quantity || 0))} · No delivery charge</p>
      {error && <Alert>{error}</Alert>}
      <button disabled={busy} className={`${btnPrimary} w-full`}>
        {busy ? 'Booking…' : ticketPrice ? 'Reserve seats & continue to payment' : 'Confirm free booking'}
      </button>
      <p className="text-xs text-[#8C7F76]">Paid tickets are held for 30 minutes and confirmed after verified payment. Free bookings are confirmed immediately.</p>
      <Link to="/account?tab=events" className="text-sm underline">My event bookings</Link>
    </form>
  )
}
