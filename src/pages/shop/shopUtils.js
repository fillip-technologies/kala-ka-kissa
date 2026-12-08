import { PAINTINGS } from '../../data/paintings'
import { CRAFT_PRODUCTS } from '../../data/crafts'

// Look up a cart id ('p-12' / 'c-14') in the loaded catalogue for a quick preview.
// Prices here are rupees and only indicative — the backend quote is the real price.
export function catalogItem(id) {
  const painting = PAINTINGS.find((p) => p.id === id)
  if (painting) return { id, title: painting.title, image: painting.image, price: Number(painting.price) || 0, stock: painting.stock ?? 1, href: `/paintings/${painting.slug}`, kind: 'Painting' }
  const craft = CRAFT_PRODUCTS.find((c) => c.id === id)
  if (craft) return { id, title: craft.title, image: craft.image, price: Number(craft.price) || 0, stock: craft.stock ?? 1, href: `/crafts/${craft.slug}`, kind: 'Craft' }
  return null
}

// Rupee amounts (catalogue prices and saved orders, e.g. "349.00"). Quote amounts are paise → use rupees() from api/commerce.
export const inr = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`

export const ORDER_STATUS = {
  PENDING_PAYMENT: ['Awaiting payment', 'bg-[#FFF4E0] text-[#9A5B00]'],
  CONFIRMED: ['Confirmed', 'bg-[#E8F3EA] text-[#2E6B3A]'],
  PROCESSING: ['Being packed', 'bg-[#E8F3EA] text-[#2E6B3A]'],
  PARTIALLY_SHIPPED: ['Partly shipped', 'bg-[#E9F0FA] text-[#2B5A9A]'],
  SHIPPED: ['Shipped', 'bg-[#E9F0FA] text-[#2B5A9A]'],
  PARTIALLY_DELIVERED: ['Partly delivered', 'bg-[#E9F0FA] text-[#2B5A9A]'],
  DELIVERED: ['Delivered', 'bg-[#E8F3EA] text-[#2E6B3A]'],
  CANCELLED: ['Cancelled', 'bg-[#F3EEEA] text-[#7A6E66]'],
  RETURNED: ['Returned', 'bg-[#F3EEEA] text-[#7A6E66]'],
  EXPIRED: ['Expired — not paid in time', 'bg-[#F3EEEA] text-[#7A6E66]'],
}

// Shopper-facing sentence for each bag correction from quoteWithFixes()
export function describeFixes(fixes) {
  return fixes.map((fix) => {
    const title = fix.title || catalogItem(fix.id)?.title || 'One piece'
    return fix.available > 0
      ? `Only ${fix.available} of “${title}” ${fix.available === 1 ? 'is' : 'are'} left, so we updated the quantity.`
      : `“${title}” is sold out or no longer available, so we removed it from your bag.`
  })
}
