import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import { cancelOrder, gatewayLabel, getGateways, getOrder, payForOrder, verifyPayment } from '../../api/commerce'
import { Alert, ShopShell, StatusBadge, btnGhost, btnPrimary } from './shopShared'
import { inr } from './shopUtils'

const PAYMENT_LABEL = { SUCCESS: 'Paid', COD_CONFIRMED: 'Cash on Delivery', PENDING: 'Pending', FAILED: 'Failed', CREATED: 'Started', READY: 'Started', ERROR: 'Needs checking' }

/** /orders/:id — order status, items, address, payments; pay, re-check payment or cancel. */
export default function OrderDetailPage() {
  const { id } = useParams()
  const { user, isLoggedIn, ready } = useAuth()
  const location = useLocation()
  const [order, setOrder] = useState(null)
  const [gateways, setGateways] = useState([])
  const [error, setError] = useState(location.state?.paymentError || '')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState('')

  const load = useCallback(() => getOrder(id).then(setOrder).catch((err) => setError(err.message)), [id])

  useEffect(() => {
    if (!isLoggedIn) return
    load()
    getGateways().then(setGateways).catch(() => {})
  }, [isLoggedIn, load])

  if (!ready) return <ShopShell eyebrow="Order" title="Loading…" />
  if (!isLoggedIn) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (!order) return <ShopShell eyebrow="Order" title={error ? 'Order not found' : 'Loading…'}>{error && <Alert>{error}</Alert>}</ShopShell>

  const awaitingPayment = order.status === 'PENDING_PAYMENT' && order.paymentStatus !== 'SUCCESS'
  const eventBooking = order.items.some(item => item.type === 'event')
  const lastPayment = order.payments[0]
  const subtotal = order.items.reduce((s, it) => s + Number(it.unitPrice) * it.qty, 0)

  const run = async (label, fn) => {
    setBusy(label)
    setError('')
    setNotice('')
    try {
      await fn()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy('')
      load()
    }
  }

  const pay = (gateway) =>
    run('pay', async () => {
      const result = await payForOrder(order.id, gateway, { name: order.address?.full_name, email: user.email, phone: order.address?.mobile })
      if (result.left) return
      if (result.cod || result.status === 'COD_CONFIRMED') setNotice('Order confirmed via Cash on Delivery.')
      else if (result.cancelled) setNotice('Payment window closed. You can try again any time before the order expires.')
      else if (result.status === 'SUCCESS') setNotice('Payment received — thank you! Your order is confirmed.')
      else if (result.status === 'FAILED') setError('The payment did not go through. Please try again.')
      else setNotice('Your payment is being confirmed by the bank. Check again in a few minutes.')
    })

  const recheck = () =>
    run('verify', async () => {
      const result = await verifyPayment(lastPayment.reference)
      setNotice(result.status === 'SUCCESS' ? 'Payment confirmed.' : result.status === 'FAILED' ? 'This payment failed.' : 'Still waiting for the bank to confirm.')
    })

  const cancel = () => {
    if (!window.confirm(eventBooking ? 'Cancel this unpaid booking and release the seats?' : 'Cancel this order? The pieces will be released for others to buy.')) return
    run('cancel', async () => {
      await cancelOrder(order.id)
      setNotice('Your order has been cancelled.')
    })
  }

  return (
    <ShopShell eyebrow={`${eventBooking ? 'Booking' : 'Order'} ${order.number}`} title={eventBooking ? 'Event booking details' : 'Order details'}>
      <div className="flex flex-wrap items-center gap-3">
        <StatusBadge status={order.status} />
        <span className="text-[14px] text-[#8C7F76]">Placed {new Date(order.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
      </div>

      <div className="mt-6 space-y-3">
        {location.state?.payment?.status === 'SUCCESS' && !notice && <Alert tone="warn">Payment received — thank you! Your order is confirmed.</Alert>}
        {location.state?.payment?.cod && !notice && <Alert tone="warn">Order confirmed via Cash on Delivery. Keep ₹{Number(order.total).toLocaleString('en-IN')} ready on delivery.</Alert>}
        {notice && <Alert tone="warn">{notice}</Alert>}
        {error && <Alert>{error}</Alert>}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        <section className="lg:col-span-7">
          <ul className="divide-y divide-[#EDE6DA] border-y border-[#EDE6DA]">
            {order.items.map((it) => (
              <li key={it.id} className="flex gap-4 py-4">
                {it.image ? <img src={it.image} alt="" className="w-20 h-20 rounded-xl object-cover" /> : <div className="w-20 h-20 rounded-xl bg-[#F3EEEA]" />}
                <div className="flex-1">
                  <p className="font-master-heading text-lg text-[#1C1613]">{it.title}</p>
                  <p className="text-[13px] text-[#8C7F76]">Qty {it.qty} · {inr(it.unitPrice)} each</p>
                  {it.event && <p className="text-sm mt-2">{it.event.startDate}{it.event.endDate ? ` – ${it.event.endDate}` : ''} · {it.event.time}<br />{it.event.venue}, {it.event.city}</p>}
                  {it.tracking && typeof it.tracking === 'object' && (it.tracking.number || it.tracking.url) && (
                    <p className="mt-1 text-[13px]">
                      Tracking: {it.tracking.courier ? `${it.tracking.courier} · ` : ''}
                      {it.tracking.url ? <a href={it.tracking.url} target="_blank" rel="noreferrer" className="underline">{it.tracking.number || 'Track parcel'}</a> : it.tracking.number}
                    </p>
                  )}
                </div>
                <p className="font-semibold whitespace-nowrap">{inr(Number(it.unitPrice) * it.qty)}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-4 ml-auto max-w-xs space-y-1.5 text-[15px]">
            <div className="flex justify-between"><dt className="text-[#6B615B]">Subtotal</dt><dd>{inr(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-[#6B615B]">Shipping</dt><dd>{Number(order.shipping) ? inr(order.shipping) : 'Free'}</dd></div>
            <div className="flex justify-between text-lg font-semibold"><dt>Total</dt><dd>{inr(order.total)}</dd></div>
          </dl>
        </section>

        <aside className="lg:col-span-5 space-y-6">
          {eventBooking && order.status === 'CONFIRMED' && <Alert tone="warn">Booking confirmed. Keep booking reference {order.number} for event entry.</Alert>}
          {eventBooking && order.status === 'PAYMENT_REVIEW' && <Alert>Payment received but your booking needs admin review. This is not a confirmed entry ticket yet.</Alert>}
          {order.address && !eventBooking && (
            <div className="rounded-2xl border border-[#E8DDCF] bg-white p-6 text-[14px] text-[#3D3531]">
              <h2 className="font-master-heading text-xl text-[#1C1613]">Delivering to</h2>
              <p className="mt-3 font-semibold">{order.address.full_name}</p>
              <p>{order.address.address_line1}</p>
              {order.address.address_line2 && <p>{order.address.address_line2}</p>}
              <p>{order.address.city}, {order.address.state} {order.address.pincode}</p>
              <p className="mt-1 text-[#8C7F76]">{order.address.mobile}</p>
            </div>
          )}

          <div className="rounded-2xl border border-[#E8DDCF] bg-white p-6">
            <h2 className="font-master-heading text-xl text-[#1C1613]">Payment</h2>
            {order.payments.length ? (
              <ul className="mt-3 space-y-1.5 text-[14px]">
                {order.payments.map((p) => (
                  <li key={p.id} className="flex justify-between gap-3">
                    <span>{gatewayLabel(p.gateway)}{p.method ? ` · ${p.method}` : ''}</span>
                    <span className="font-semibold">{PAYMENT_LABEL[p.status] || p.status}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[14px] text-[#8C7F76]">{eventBooking && Number(order.total) === 0 ? 'Free event booking — no payment required.' : 'No payment yet.'}</p>
            )}

            <div className="mt-5 flex flex-wrap gap-2">
              {awaitingPayment && gateways.filter((g) => !eventBooking || g.name !== 'cod').map((g) => (
                <button key={g.name} type="button" disabled={!!busy} onClick={() => pay(g.name)} className={btnPrimary}>
                  {busy === 'pay' ? 'Processing…' : g.name === 'cod' ? `Confirm Cash on Delivery (${inr(order.total)})` : `Pay ${inr(order.total)}${gateways.length > 1 ? ` with ${gatewayLabel(g.name)}` : ''}`}
                </button>
              ))}
              {lastPayment && !['SUCCESS', 'COD_CONFIRMED'].includes(lastPayment.status) && (
                <button type="button" disabled={!!busy} onClick={recheck} className={btnGhost}>{busy === 'verify' ? 'Checking…' : 'Check payment status'}</button>
              )}
              {awaitingPayment && (
                <button type="button" disabled={!!busy} onClick={cancel} className={`${btnGhost} text-[#B4362F]`}>{busy === 'cancel' ? 'Cancelling…' : 'Cancel order'}</button>
              )}
            </div>
            {awaitingPayment && !gateways.length && <p className="mt-3 text-[13px] text-[#8C7F76]">Online payment is not switched on yet.</p>}
          </div>

          <Link to={eventBooking ? '/account?tab=events' : '/account?tab=orders'} className="block text-[14px] text-[#6B615B] hover:text-[#904528]">← {eventBooking ? 'My event bookings' : 'All orders'}</Link>
        </aside>
      </div>
    </ShopShell>
  )
}
