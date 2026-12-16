import { useEffect, useState } from 'react'
import { apiRequest, PUBLIC_ENDPOINTS } from '../../api/client'
import { api } from '../../admin/api'
import { ADMIN_ENDPOINTS } from '../../admin/shared/apiEndpoints'

const money = value => (Number(value) / 100).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })

const CATEGORY_LABELS = {
  originalPainting: 'Original painting sale',
  secondHandPainting: 'Second-hand painting sale',
  handmadeCraft: 'Handmade crafts sale',
  artistBooking: 'Artist booking',
  paidWorkshop: "Artist's paid workshop",
  brandCollaboration: 'Brand collaboration',
}

// Output only: product and request pages keep their own normal input fields.
export function PriceBreakdownView({ result, category = '' }) {
  if (!result) return null
  const current = result.current
  const resolvedCategory = category || result.category || ''
  const categoryLabel = CATEGORY_LABELS[resolvedCategory] || ''
  const rows = [[categoryLabel ? `Entered amount (${categoryLabel})` : 'Entered product price', result.entered]]
  if (current && current.settings.taxScope === 'commission' && current.productGross !== result.entered) {
    rows.push(['Product price including GST', current.productGross])
  }
  if (current && current.settings.taxScope === 'product_and_commission' && current.base !== result.entered) {
    rows.push(['Product base excluding included GST', current.base])
  }
  if (result.showCommission) rows.push([`+ Commission (${result.commissionPercent}%)`, result.commission])
  if (current) {
    const subtotalLabel =
      current.settings.taxScope === 'product_and_commission' && !current.settings.enteredIncludesGst
        ? 'Subtotal (price + commission)'
        : 'Subtotal before added GST'
    rows.push([subtotalLabel, current.subtotal])
  }
  if (result.showGst) {
    const scope = result.taxScope || current?.settings.taxScope
    const percent = scope === 'commission' ? result.commissionGstPercent : result.productGstPercent
    rows.push([`+ ${scope === 'commission' ? 'Commission GST' : 'GST on product + commission'} (${percent}%)`, result.addedTax])
  }
  rows.push(['Selling price (shown in shop)', result.selling])
  if (Number(result.shipping) > 0 || !['artistBooking', 'paidWorkshop', 'brandCollaboration'].includes(resolvedCategory)) {
    rows.push(['+ Estimated delivery', result.shipping])
  }
  return (
    <section aria-label="Selling price calculation" style={{ width: '100%', boxSizing: 'border-box', margin: '12px 0', padding: 16, border: '1px solid #dfd8ce', borderRadius: 12, background: '#faf7f1', fontSize: 14 }}>
      <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 10 }}>
        Selling price calculation{categoryLabel ? ` — ${categoryLabel}` : ''}
      </h3>
      {result.showCommission && Number(result.commissionPercent) === 0 && (
        <p style={{ color: '#875500', marginBottom: 10 }}>
          Commission is currently set to 0% by the admin (Users &amp; KYC approval → Commerce settings).
        </p>
      )}
      <dl>
        {rows.map(([label, amount]) => (
          <div key={label} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 6 }}>
            <dt>{label}</dt><dd style={{ margin: 0, fontWeight: 600 }}>{money(amount)}</dd>
          </div>
        ))}
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, borderTop: '1px solid #dfd8ce', paddingTop: 10, fontWeight: 700 }}>
          <dt>Estimated customer total</dt><dd style={{ margin: 0 }}>{money(result.customerTotal)}</dd>
        </div>
        {current?.vendorPayable !== undefined && (
          <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px dashed #dfd8ce', fontSize: 13 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, color: '#2E6B3A' }}>
              <dt>Vendor payout (Seller receives)</dt>
              <dd style={{ margin: 0, fontWeight: 700 }}>{money(current.vendorPayable)}</dd>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginTop: 4, color: '#221C19' }}>
              <dt>Superadmin retained (Commission + GST{Number(result.shipping) > 0 ? ' + Delivery' : ''})</dt>
              <dd style={{ margin: 0, fontWeight: 700 }}>{money(result.customerTotal - current.vendorPayable)}</dd>
            </div>
            <p style={{ margin: '6px 0 0', fontSize: 12, color: '#6B615B' }}>
              Split: Vendor {money(current.vendorPayable)} · Commission {money(current.commission)} · GST {money(current.gstPayable ?? current.addedTax)}
              {Number(result.shipping) > 0 ? ` · Delivery ${money(result.shipping)}` : ''}
            </p>
          </div>
        )}
      </dl>
      <p style={{ fontSize: 12, marginTop: 8 }}>For one item. Delivery may change with pincode and cart contents.</p>
    </section>
  )
}

export default function SellingPricePreview({ price, admin = false, category = '' }) {
  const [snapshot, setSnapshot] = useState(null)
  const amount = String(price ?? '').trim()
  const cacheKey = `${amount}:${category}`
  useEffect(() => {
    if (!/^\d{1,6}(\.\d{1,2})?$/.test(amount) || Number(amount) <= 0) return
    let live = true
    // Debounce typing; ignore responses for an older price/category or an unmounted form.
    const timer = setTimeout(async () => {
      try {
        const body = category ? { price: amount, category } : { price: amount }
        const result = admin
          ? await api(ADMIN_ENDPOINTS.COMMERCE_PREVIEW, 'POST', body)
          : await apiRequest(PUBLIC_ENDPOINTS.PRICING_PREVIEW, { method: 'POST', body })
        if (live) setSnapshot({ cacheKey, result })
      } catch (error) {
        if (live) setSnapshot({ cacheKey, error: error.message })
      }
    }, 350)
    return () => { live = false; clearTimeout(timer) }
  }, [amount, admin, category, cacheKey])
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(amount) || Number(amount) <= 0) return null
  if (snapshot?.cacheKey !== cacheKey) return <p role="status">Calculating selling price…</p>
  if (snapshot.error) return <p role="alert">Price preview: {snapshot.error}</p>
  return <PriceBreakdownView result={snapshot.result} category={category} />
}
