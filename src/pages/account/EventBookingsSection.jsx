import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { myEventBookings } from '../../api/eventBookings'
import { Alert, StatusBadge, btnGhost, btnPrimary } from '../shop/shopShared'
import { inr } from '../shop/shopUtils'

export default function EventBookingsSection() {
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let live = true
    myEventBookings(page)
      .then((result) => {
        if (live) {
          setData(result)
          setError('')
        }
      })
      .catch((err) => {
        if (live) setError(err.message)
      })
    return () => {
      live = false
    }
  }, [page, tick])

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-master-body font-bold text-xl text-[#1C1613]">My Event Bookings</h2>
          <p className="mt-1 text-[14px] text-[#6B615B]">
            Your booked exhibitions, workshops, and performances with live payment and entry pass status.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/events" className={btnGhost}>
            Browse events
          </Link>
          <button type="button" className={btnGhost} onClick={() => setTick(tick + 1)}>
            Refresh
          </button>
        </div>
      </div>

      {error && <Alert>{error}</Alert>}
      {!data && !error && <p className="text-[#8C7F76]">Loading bookings…</p>}
      {data?.rows.length === 0 && (
        <div className="rounded-2xl border border-[#E8DDCF] bg-white p-8">
          <p className="text-[#6B615B]">No events booked yet.</p>
          <Link to="/events" className={`${btnPrimary} mt-4`}>
            Explore upcoming events
          </Link>
        </div>
      )}

      {data?.rows.map((order) => {
        const pendingPay = order.status === 'PENDING_PAYMENT' && Number(order.total) > 0
        return (
          <article key={order.id} className="rounded-2xl border border-[#E8DDCF] bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-medium text-[#6B615B]">Booking {order.number}</p>
              <StatusBadge status={order.status} />
            </div>
            {order.items.map((item) => (
              <div key={item.id} className="flex flex-wrap gap-4 items-start">
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-20 h-20 rounded-xl object-cover bg-[#F3EEEA] shrink-0"
                  />
                )}
                <div className="min-w-0 flex-1 space-y-1">
                  <h3 className="font-master-body font-bold text-lg text-[#1C1613]">{item.title}</h3>
                  {item.event && (
                    <>
                      <p className="text-[14px] text-[#3D3531]">
                        {item.event.startDate}
                        {item.event.endDate ? ` – ${item.event.endDate}` : ''} · {item.event.time}
                      </p>
                      <p className="text-[14px] text-[#6B615B]">
                        {item.event.venue}, {item.event.city} · {item.qty}{' '}
                        {item.qty === 1 ? 'ticket' : 'tickets'}
                      </p>
                    </>
                  )}
                </div>
              </div>
            ))}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EDE6DA]">
              <p className="text-[14px] font-semibold text-[#221C19]">
                Total {inr(order.total)} ·{' '}
                {Number(order.total) === 0 ? 'Free booking' : `Payment: ${order.paymentStatus}`}
              </p>
              <Link
                to={`/orders/${order.id}`}
                className={pendingPay ? btnPrimary : 'inline-block text-[14px] text-[#904528] font-semibold underline'}
              >
                {pendingPay ? 'Complete payment →' : 'Booking details & pass →'}
              </Link>
            </div>
          </article>
        )
      })}

      {data && data.total > 0 && (
        <div className="flex gap-3 items-center">
          <button
            type="button"
            className={btnGhost}
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>
          <span className="text-[13.5px] text-[#6B615B]">
            {data.total} bookings · Page {page}
          </span>
          <button
            type="button"
            className={btnGhost}
            disabled={page * 10 >= data.total}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </section>
  )
}
