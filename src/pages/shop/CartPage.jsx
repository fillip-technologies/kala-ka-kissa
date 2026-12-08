import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useCart } from '../../context/useCart'
import { quoteWithFixes, rupees } from '../../api/commerce'
import { Alert, ShopShell, btnGhost, btnPrimary, inputCls } from './shopShared'
import { catalogItem, describeFixes, inr } from './shopUtils'

const PINCODE_KEY = 'kkk-pincode'

/** /cart — items, quantities, and a live delivery + price check for a pincode. */
export default function CartPage() {
  const { items, removeItem, setQty, replaceItems } = useCart()
  const navigate = useNavigate()
  const [pincode, setPincode] = useState(() => localStorage.getItem(PINCODE_KEY) || '')
  const [quote, setQuote] = useState(null)
  const [error, setError] = useState('')
  const location = useLocation()
  // Checkout sends its corrections here when they emptied the bag
  const [notices, setNotices] = useState(() => location.state?.notices || [])
  const [checking, setChecking] = useState(false)

  const rows = items.map((i) => ({ ...i, info: catalogItem(i.id) }))
  const estimate = rows.reduce((sum, r) => sum + (r.info?.price || 0) * r.qty, 0)

  const check = async (e) => {
    e?.preventDefault()
    setError('')
    setNotices([])
    setQuote(null)
    if (!/^[1-9]\d{5}$/.test(pincode)) return setError('Enter a valid six-digit pincode.')
    setChecking(true)
    try {
      localStorage.setItem(PINCODE_KEY, pincode)
      const result = await quoteWithFixes(items, pincode)
      if (result.fixes.length) {
        replaceItems(result.items)
        setNotices(describeFixes(result.fixes))
      }
      setQuote(result.quote)
    } catch (err) {
      setError(err.message)
    } finally {
      setChecking(false)
    }
  }

  const change = (id, qty, max) => {
    setQuote(null)
    setQty(id, qty, max)
  }

  if (!items.length) {
    return (
      <ShopShell eyebrow="Your bag" title="Your bag is empty">
        {notices.length > 0 && <div className="mb-5 space-y-2 max-w-xl">{notices.map((n) => <Alert key={n} tone="warn">{n}</Alert>)}</div>}
        <p className="text-[#6B615B]">Find something made by hand and add it here.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/paintings" className={btnPrimary}>Shop paintings</Link>
          <Link to="/crafts" className={btnGhost}>Shop crafts</Link>
        </div>
      </ShopShell>
    )
  }

  return (
    <ShopShell eyebrow="Your bag" title={`${items.length} ${items.length === 1 ? 'piece' : 'pieces'} in your bag`}>
      <div className="grid gap-10 lg:grid-cols-12">
        <ul className="lg:col-span-7 divide-y divide-[#EDE6DA] border-y border-[#EDE6DA]">
          {rows.map(({ id, qty, info }) => {
            const live = quote?.items.find((q) => q.id === id)
            return (
              <li key={id} className="flex gap-4 py-5" data-cart-item={id}>
                {info?.image ? <img src={info.image} alt="" className="w-24 h-24 rounded-xl object-cover bg-[#F3EEEA]" /> : <div className="w-24 h-24 rounded-xl bg-[#F3EEEA]" />}
                <div className="flex-1 min-w-0">
                  <p className="text-[12px] uppercase tracking-wider text-[#8C7F76]">{info?.kind || 'Product'}</p>
                  {info ? <Link to={info.href} className="block font-master-heading text-xl text-[#1C1613] hover:text-[#904528] truncate">{info.title}</Link> : <p className="font-master-heading text-xl text-[#1C1613]">{live?.title || 'This piece is no longer listed'}</p>}
                  <div className="mt-3 flex items-center gap-4">
                    <label className="flex items-center gap-2 text-[13px] text-[#6B615B]">
                      Qty
                      <input type="number" min="1" max={info?.stock || 1000} value={qty} onChange={(e) => change(id, e.target.value, info?.stock || 1000)} className="w-16 rounded-lg border border-[#E0D5C7] px-2 py-1 text-[14px]" />
                    </label>
                    <button type="button" onClick={() => { setQuote(null); removeItem(id) }} className="text-[13px] text-[#B4362F] hover:underline cursor-pointer">Remove</button>
                  </div>
                </div>
                <p className="text-[15px] font-semibold text-[#221C19] whitespace-nowrap">{live ? rupees(live.total) : inr((info?.price || 0) * qty)}</p>
              </li>
            )
          })}
        </ul>

        <aside className="lg:col-span-5">
          <div className="rounded-2xl border border-[#E8DDCF] bg-white p-6">
            <h2 className="font-master-heading text-2xl text-[#1C1613]">Order summary</h2>
            <form onSubmit={check} className="mt-5">
              <label htmlFor="cart-pincode" className="text-[13px] font-semibold text-[#3D3531]">Delivery pincode</label>
              <div className="mt-2 flex gap-2">
                <input id="cart-pincode" inputMode="numeric" maxLength={6} value={pincode} onChange={(e) => { setPincode(e.target.value.replace(/\D/g, '')); setQuote(null) }} placeholder="e.g. 302001" className={inputCls} />
                <button type="submit" disabled={checking} className={btnGhost}>{checking ? 'Checking…' : 'Check'}</button>
              </div>
            </form>
            {notices.length > 0 && <div className="mt-4 space-y-2" data-cart-notices>{notices.map((n) => <Alert key={n} tone="warn">{n}</Alert>)}</div>}
            {error && <div className="mt-4"><Alert>{error}</Alert></div>}
            {quote && <p className="mt-3 text-[13px] text-[#2E6B3A]">✓ {quote.delivery.message}{quote.delivery.city ? ` — ${quote.delivery.city}` : ''}</p>}

            <dl className="mt-6 space-y-2 text-[15px]">
              <div className="flex justify-between"><dt className="text-[#6B615B]">Subtotal</dt><dd>{quote ? rupees(quote.subtotal) : inr(estimate)}</dd></div>
              <div className="flex justify-between"><dt className="text-[#6B615B]">Shipping</dt><dd>{quote ? (quote.shipping ? rupees(quote.shipping) : 'Free') : 'Enter pincode'}</dd></div>
              <div className="flex justify-between border-t border-[#EDE6DA] pt-3 text-lg font-semibold"><dt>Total</dt><dd data-cart-total>{quote ? rupees(quote.total) : '—'}</dd></div>
            </dl>

            <button type="button" disabled={!quote} onClick={() => navigate('/checkout')} className={`${btnPrimary} mt-6 w-full`}>
              Continue to checkout
            </button>
            {!quote && <p className="mt-2 text-[12.5px] text-[#8C7F76]">Check delivery to your pincode to see the final price.</p>}
          </div>
        </aside>
      </div>
    </ShopShell>
  )
}
