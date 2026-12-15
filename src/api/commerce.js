// Shop API: cart quote, delivery check, orders and online payment.
// Amounts from the backend are in paise (₹1 = 100 paise).
import { apiRequest, endpoint, PUBLIC_ENDPOINTS } from './client'

export const rupees = (paise) => `₹${(Number(paise || 0) / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`

const cartBody = (items) => items.map((i) => ({ id: i.id, qty: i.qty }))

/** Live prices, stock, shipping and total for the cart. `quoteHash` must be sent back when ordering. */
export const getQuote = (items, pincode) =>
  apiRequest(PUBLIC_ENDPOINTS.CHECKOUT_QUOTE, { method: 'POST', body: { items: cartBody(items), pincode } })

/** { serviceable, city, state, shippingPaise, message } */
export const checkPincode = (pincode) =>
  apiRequest(endpoint(PUBLIC_ENDPOINTS.DELIVERY_PINCODES_BY_PINCODE, { pincode }))

/** Online payment gateways switched on in the admin: [{ name, environment }] */
export const getGateways = () =>
  apiRequest(PUBLIC_ENDPOINTS.PAYMENT_GATEWAYS).then((r) => r.gateways || [])

/** Places the order (stock is reserved). The same key repeats safely if the request is retried. */
export const placeOrder = ({ items, address, quoteHash, idempotencyKey }) =>
  apiRequest(PUBLIC_ENDPOINTS.ORDERS, {
    method: 'POST',
    headers: { 'Idempotency-Key': idempotencyKey },
    body: { items: cartBody(items), address, quoteHash },
  }).then((r) => r.order)

export const listOrders = (page = 1) => apiRequest(`${PUBLIC_ENDPOINTS.ORDERS}?page=${page}`)
export const getOrder = (id) => apiRequest(endpoint(PUBLIC_ENDPOINTS.ORDERS_BY_ID, { id })).then((r) => r.order)
export const cancelOrder = (id) => apiRequest(endpoint(PUBLIC_ENDPOINTS.ORDERS_BY_ID_CANCEL, { id }), { method: 'POST' })

export const startPayment = (orderId, gateway) =>
  apiRequest(endpoint(PUBLIC_ENDPOINTS.ORDERS_BY_ID_PAYMENT, { id: orderId }), { method: 'POST', body: { gateway } })
export const verifyPayment = (reference) =>
  apiRequest(endpoint(PUBLIC_ENDPOINTS.PAYMENTS_BY_REFERENCE_VERIFY, { reference }), { method: 'POST' })

export const newIdempotencyKey = () =>
  (crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`).replace(/[^a-zA-Z0-9_-]/g, '')

const loadScript = (src) =>
  new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve()
    const s = document.createElement('script')
    s.src = src
    s.onload = resolve
    s.onerror = () => reject(new Error('Could not load the payment window. Check your connection and try again.'))
    document.body.appendChild(s)
  })

const postForm = (action, fields) => {
  const form = document.createElement('form')
  form.method = 'POST'
  form.action = action
  for (const [name, value] of Object.entries(fields || {})) {
    const input = document.createElement('input')
    input.type = 'hidden'
    input.name = name
    input.value = String(value)
    form.appendChild(input)
  }
  document.body.appendChild(form)
  form.submit()
}

/**
 * Opens the gateway's checkout described by the backend.
 * Redirect/form gateways leave the site and come back to /orders/:id through the backend callback.
 * Pop-up gateways (Razorpay) resolve when the window closes; the caller then verifies the payment.
 */
export async function openCheckout(checkout, { name, email, phone } = {}) {
  switch (checkout?.kind) {
    case 'redirect':
      window.location.assign(checkout.url)
      return { left: true }
    case 'form':
      postForm(checkout.action, checkout.fields)
      return { left: true }
    case 'paytm':
      postForm(`${checkout.host}/theia/api/v1/showPaymentPage?mid=${encodeURIComponent(checkout.merchantId)}&orderId=${encodeURIComponent(checkout.orderId)}`, {
        mid: checkout.merchantId,
        orderId: checkout.orderId,
        txnToken: checkout.token,
      })
      return { left: true }
    case 'cashfree': {
      await loadScript('https://sdk.cashfree.com/js/v3/cashfree.js')
      const cashfree = window.Cashfree({ mode: checkout.environment === 'production' ? 'production' : 'sandbox' })
      await cashfree.checkout({ paymentSessionId: checkout.sessionId, redirectTarget: '_self' })
      return { left: true }
    }
    case 'razorpay':
      await loadScript('https://checkout.razorpay.com/v1/checkout.js')
      return new Promise((resolve) => {
        const rzp = new window.Razorpay({
          key: checkout.key,
          order_id: checkout.order_id,
          amount: checkout.amount,
          currency: checkout.currency,
          name: 'Kala Ka Kissa',
          prefill: { name, email, contact: phone },
          handler: () => resolve({ left: false, completed: true }),
          modal: { ondismiss: () => resolve({ left: false, completed: false }) },
        })
        rzp.open()
      })
    default:
      throw new Error('This payment method is not supported on the website yet.')
  }
}

/**
 * Starts (or resumes) payment for an order with `gateway` and opens the gateway checkout.
 * Returns { left: true } when the browser is leaving for the gateway, otherwise the verify result
 * ({ status: 'SUCCESS' | 'PENDING' | 'FAILED', ... }) or { cancelled: true } if the window was closed.
 */
export async function payForOrder(orderId, gateway, customer) {
  const attempt = await startPayment(orderId, gateway)
  if (attempt.message) throw new Error(attempt.message)
  if (attempt.cod || attempt.status === 'COD_CONFIRMED') {
    return { status: 'COD_CONFIRMED', cod: true, reference: attempt.reference }
  }
  const result = await openCheckout(attempt.checkout, customer)
  if (result.left) return result
  if (!result.completed) return { cancelled: true, reference: attempt.reference }
  return { ...(await verifyPayment(attempt.reference)), reference: attempt.reference }
}

export const gatewayLabel = (name) =>
  ({ razorpay: 'Razorpay (Online)', cod: 'Cash on Delivery (COD)', cashfree: 'Cashfree', payu: 'PayU', paytm: 'Paytm', ccavenue: 'CCAvenue', billdesk: 'BillDesk', instamojo: 'Instamojo' })[name] || name

/**
 * Quote that survives stock problems. When the backend refuses the bag (409: a piece sold out, or
 * "X: only N available"), each piece is checked on its own to find the culprits, the bag is
 * corrected (quantity lowered to what's left, sold-out pieces dropped) and quoted again.
 * Returns { quote, items, fixes } — `items` is the corrected bag, `fixes` lists what changed:
 * [{ id, available, title }]. `quote` is null when nothing in the bag can be bought.
 */
export async function quoteWithFixes(items, pincode) {
  try {
    return { quote: await getQuote(items, pincode), items, fixes: [] }
  } catch (error) {
    if (error.status !== 409) throw error
  }
  const checks = await Promise.all(
    items.map(async (item) => {
      try {
        await getQuote([item], pincode)
        return null
      } catch (error) {
        if (error.status !== 409) throw error
        const match = /^(.*): only (\d+) available$/.exec(error.message)
        return { id: item.id, available: match ? Math.min(Number(match[2]), item.qty) : 0, title: match ? match[1] : '' }
      }
    })
  )
  const fixes = checks.filter(Boolean)
  const fixed = items
    .map((item) => {
      const fix = fixes.find((f) => f.id === item.id)
      return fix ? { ...item, qty: fix.available } : item
    })
    .filter((item) => item.qty > 0)
  return { quote: fixed.length ? await getQuote(fixed, pincode) : null, items: fixed, fixes }
}
