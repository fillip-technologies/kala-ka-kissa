import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useCart } from '../../context/useCart'
import { useAuth } from '../../context/useAuth'
import { checkPincode, gatewayLabel, getGateways, newIdempotencyKey, payForOrder, placeOrder, quoteWithFixes, rupees } from '../../api/commerce'
import { describeFixes } from './shopUtils'
import { Alert, ShopShell, btnPrimary, inputCls } from './shopShared'

const ADDRESS_KEY = 'kkk-address'
const FIELDS = [
  ['full_name', 'Full name', 'sm:col-span-2', { autoComplete: 'name' }],
  ['mobile', 'Mobile number', '', { inputMode: 'tel', autoComplete: 'tel', placeholder: '10-digit mobile' }],
  ['pincode', 'Pincode', '', { inputMode: 'numeric', maxLength: 6, autoComplete: 'postal-code' }],
  ['address_line1', 'House, street, area', 'sm:col-span-2', { autoComplete: 'address-line1' }],
  ['address_line2', 'Landmark (optional)', 'sm:col-span-2', { autoComplete: 'address-line2' }],
  ['city', 'City', '', { autoComplete: 'address-level2' }],
  ['state', 'State', '', { autoComplete: 'address-level1' }],
]

function validate(a) {
  const e = {}
  if ((a.full_name || '').trim().length < 2) e.full_name = 'Enter your name.'
  if (!/^\+?\d{10,14}$/.test((a.mobile || '').replace(/\s/g, ''))) e.mobile = 'Enter a valid mobile number.'
  if (!/^[1-9]\d{5}$/.test(a.pincode || '')) e.pincode = 'Enter a six-digit pincode.'
  if ((a.address_line1 || '').trim().length < 5) e.address_line1 = 'Enter your full address.'
  if ((a.city || '').trim().length < 2) e.city = 'Enter your city.'
  if ((a.state || '').trim().length < 2) e.state = 'Enter your state.'
  return e
}

/** /checkout — delivery address, live total, place order and pay. Login required. */
export default function CheckoutPage() {
  const { items, clear, replaceItems } = useCart()
  const { user, phone: userPhone, isLoggedIn, ready } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [address, setAddress] = useState(() => {
    try {
      return { pincode: localStorage.getItem('kkk-pincode') || '', ...JSON.parse(localStorage.getItem(ADDRESS_KEY) || '{}') }
    } catch {
      return {}
    }
  })
  const [errors, setErrors] = useState({})
  const [savedQuote, setQuote] = useState(null)
  const [pinCheck, setPinCheck] = useState({ busy: false, info: null, error: '' })
  const [gateways, setGateways] = useState(null)
  const [gateway, setGateway] = useState('')
  const [serverError, setServerError] = useState('')
  const [notices, setNotices] = useState([])
  const [busy, setBusy] = useState(false)
  const keyRef = useRef(null)

  useEffect(() => {
    if (userPhone && !address.mobile) {
      setAddress((a) => (a.mobile ? a : { ...a, mobile: userPhone }))
    }
  }, [userPhone, address.mobile])

  useEffect(() => {
    getGateways()
      .then((list) => {
        setGateways(list)
        const razorpay = list.find((item) => item.name === 'razorpay')
        setGateway((g) => g || razorpay?.name || list[0]?.name || '')
      })
      .catch(() => setGateways([]))
  }, [])

  // Re-price whenever the cart or the pincode changes
  const pincode = address.pincode || ''
  const quote = savedQuote?.delivery?.pincode === pincode ? savedQuote : null // only the quote for this pincode
  useEffect(() => {
    keyRef.current = null // a different cart is a different order
    if (!items.length || !/^[1-9]\d{5}$/.test(pincode)) return undefined
    let live = true
    quoteWithFixes(items, pincode)
      .then((result) => {
        if (!live) return
        if (result.fixes.length) {
          // Some pieces sold out / ran low: correct the bag (this re-runs the quote) and say what changed
          setNotices(describeFixes(result.fixes))
          replaceItems(result.items)
        }
        setQuote(result.quote)
        setServerError('')
      })
      .catch((err) => live && (setQuote(null), setServerError(err.message)))
    return () => {
      live = false
    }
  }, [items, pincode, replaceItems])

  if (!ready) return <ShopShell eyebrow="Checkout" title="Loading…" />
  if (!isLoggedIn) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  // (busy: the cart is emptied on purpose once the order is placed — don't bounce to /cart then)
  if (!items.length && !busy) return <Navigate to="/cart" replace state={{ notices }} />

  const set = (name) => (e) => {
    const value = name === 'pincode' ? e.target.value.replace(/\D/g, '').slice(0, 6) : e.target.value
    setAddress((a) => ({ ...a, [name]: value }))
    setErrors((er) => ({ ...er, [name]: undefined }))
    if (name === 'pincode') {
      setPinCheck({ busy: false, info: null, error: '' })
    }
  }

  const verifyPincodeNow = async () => {
    if (!/^[1-9]\d{5}$/.test(pincode)) {
      setPinCheck({ busy: false, info: null, error: 'Enter a valid 6-digit Indian pincode.' })
      return
    }
    setPinCheck({ busy: true, info: null, error: '' })
    try {
      const info = await checkPincode(pincode)
      setPinCheck({ busy: false, info, error: info.serviceable ? '' : info.message })
      if (info.serviceable) {
        setAddress((a) => ({
          ...a,
          city: a.city || info.city || '',
          state: a.state || info.state || '',
        }))
        const refreshed = await quoteWithFixes(items, pincode)
        setQuote(refreshed.quote)
        setServerError('')
      }
    } catch (err) {
      setPinCheck({ busy: false, info: null, error: err.message || 'Could not check pincode.' })
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    setServerError('')
    const found = validate(address)
    setErrors(found)
    if (Object.keys(found).length) return
    if (!quote) return setServerError('We could not price your bag for this pincode yet.')
    if (!gateway) return setServerError('Online payment is not available yet.')
    setBusy(true)
    const clean = { ...address, mobile: address.mobile.replace(/\s/g, '') }
    try {
      localStorage.setItem(ADDRESS_KEY, JSON.stringify(clean))
    } catch {
      /* not critical */
    }
    keyRef.current ||= newIdempotencyKey()
    let order
    try {
      order = await placeOrder({ items, address: clean, quoteHash: quote.quoteHash, idempotencyKey: keyRef.current })
    } catch (err) {
      setBusy(false)
      // Price or stock changed since the quote → refresh it so the shopper sees the new total
      if (err.status === 409) replaceItems([...items]) // re-runs the stock-aware quote
      return setServerError(err.message)
    }
    clear() // the order now holds the items (stock is reserved for it)
    try {
      const result = await payForOrder(order.id, gateway, { name: clean.full_name, email: user.email, phone: clean.mobile })
      if (result.left) return // browser is going to the gateway; it returns to /orders/:id
      navigate(`/orders/${order.id}`, { replace: true, state: { payment: result } })
    } catch (err) {
      navigate(`/orders/${order.id}`, { replace: true, state: { paymentError: err.message } })
    }
  }

  const noGateway = gateways && !gateways.length

  return (
    <ShopShell eyebrow="Checkout" title="Where should we send it?">
      <form onSubmit={submit} noValidate className="grid gap-10 lg:grid-cols-12">
        <section className="lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-2">
            {FIELDS.map(([name, label, span, props]) => (
              <label key={name} className={`block ${span}`}>
                <span className="text-[13px] font-semibold text-[#3D3531]">{label}</span>
                {name === 'pincode' ? (
                  <>
                    <div className="mt-1.5 flex gap-2">
                      <input name={name} value={address[name] || ''} onChange={set(name)} aria-invalid={!!errors[name]} className={`${inputCls} flex-1`} {...props} />
                      <button
                        type="button"
                        disabled={pinCheck.busy || !/^[1-9]\d{5}$/.test(pincode)}
                        onClick={verifyPincodeNow}
                        className="px-4 rounded-xl border border-[#904528] text-[#904528] text-[13px] font-semibold hover:bg-[#904528]/5 disabled:opacity-50 cursor-pointer shrink-0"
                      >
                        {pinCheck.busy ? 'Checking…' : 'Check'}
                      </button>
                    </div>
                    {pinCheck.info?.serviceable && (
                      <span className="mt-1 block text-[12px] text-[#2E6B3A]">
                        {pinCheck.info.message} · Shipping {rupees(pinCheck.info.shippingPaise)}
                      </span>
                    )}
                    {pinCheck.error && <span className="mt-1 block text-[12px] text-[#B4362F]">{pinCheck.error}</span>}
                  </>
                ) : (
                  <input name={name} value={address[name] || ''} onChange={set(name)} aria-invalid={!!errors[name]} className={`${inputCls} mt-1.5`} {...props} />
                )}
                {errors[name] && <span className="mt-1 block text-[12.5px] text-[#B4362F]">{errors[name]}</span>}
              </label>
            ))}
          </div>
          <p className="mt-4 text-[13px] text-[#8C7F76]">Ordering as {user.email}. We deliver within India.</p>
        </section>

        <aside className="lg:col-span-5">
          <div className="rounded-2xl border border-[#E8DDCF] bg-white p-6">
            <h2 className="font-master-heading text-2xl text-[#1C1613]">Your order</h2>
            {quote ? (
              <>
                <ul className="mt-4 space-y-3">
                  {quote.items.map((it) => (
                    <li key={it.id} className="flex justify-between gap-3 text-[14px]">
                      <span className="text-[#3D3531]">{it.title} × {it.qty}</span>
                      <span className="whitespace-nowrap">{rupees(it.total)}</span>
                    </li>
                  ))}
                </ul>
                <dl className="mt-5 space-y-2 border-t border-[#EDE6DA] pt-4 text-[15px]">
                  <div className="flex justify-between"><dt className="text-[#6B615B]">Subtotal</dt><dd>{rupees(quote.subtotal)}</dd></div>
                  <div className="flex justify-between">
                    <dt className="text-[#6B615B]">
                      Shipping{quote.delivery?.courierName ? ` (${quote.delivery.courierName})` : ''}
                    </dt>
                    <dd>{quote.shipping ? rupees(quote.shipping) : 'Free'}</dd>
                  </div>
                  {quote.delivery?.etaDays && (
                    <div className="flex justify-between text-[13px]"><dt className="text-[#8C7F76]">Estimated delivery</dt><dd className="text-[#4E4641]">{quote.delivery.etaDays}</dd></div>
                  )}
                  <div className="flex justify-between text-lg font-semibold"><dt>Total</dt><dd data-checkout-total>{rupees(quote.total)}</dd></div>
                </dl>
              </>
            ) : (
              <p className="mt-4 text-[14px] text-[#8C7F76]">Enter your pincode to see dynamic shipping &amp; total.</p>
            )}

            {gateways?.length > 0 && (
              <fieldset className="mt-6">
                <legend className="text-[13px] font-semibold text-[#3D3531]">Payment Method</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {gateways.map((g) => (
                    <label key={g.name} className={`px-4 py-2 rounded-full border text-[13.5px] font-medium cursor-pointer ${gateway === g.name ? 'border-[#904528] text-[#904528] bg-[#904528]/5' : 'border-[#E0D5C7]'}`}>
                      <input type="radio" name="gateway" value={g.name} checked={gateway === g.name} onChange={() => setGateway(g.name)} className="sr-only" />
                      {gatewayLabel(g.name)}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {notices.length > 0 && <div className="mt-5 space-y-2">{notices.map((n) => <Alert key={n} tone="warn">{n}</Alert>)}</div>}
            {serverError && <div className="mt-5"><Alert>{serverError}</Alert></div>}
            {noGateway && (
              <div className="mt-5">
                <Alert tone="warn">
                  No payment method is switched on yet, so orders can’t be placed right now. Please <Link to="/enquire" className="underline">send us an enquiry</Link> to buy this piece.
                </Alert>
              </div>
            )}

            <button type="submit" disabled={busy || !quote || !gateway} className={`${btnPrimary} mt-6 w-full`}>
              {busy
                ? 'Placing your order…'
                : quote
                  ? gateway === 'cod'
                    ? `Place COD order · ${rupees(quote.total)}`
                    : `Place order & pay ${rupees(quote.total)}`
                  : 'Place order & pay'}
            </button>
            <Link to="/cart" className="mt-3 block text-center text-[13px] text-[#6B615B] hover:text-[#904528]">← Back to bag</Link>
          </div>
        </aside>
      </form>
    </ShopShell>
  )
}
