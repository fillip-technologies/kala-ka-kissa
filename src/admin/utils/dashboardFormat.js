export const ACTIVITY_LABELS = { order: 'Order / booking', request: 'Customer request', vendor: 'Vendor registration',
  kyc: 'KYC verification', profile: 'Profile switch', content: 'Content submission', enquiry: 'Enquiry' };
export function indiaDay(value) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(value));
}
export function dateLabel(value) {
  return new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value));
}
export function timeLabel(value) {
  return new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true }).format(new Date(value));
}
export const statusLabel = value => String(value || 'Pending').replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
export function statusTone(value) {
  if (['APPROVED', 'SUCCESS', 'CONFIRMED', 'DELIVERED', 'RESOLVED'].includes(value)) return 'success';
  if (['REJECTED', 'FAILED', 'CANCELLED', 'EXPIRED'].includes(value)) return 'danger';
  if (['PENDING', 'NEW', 'PENDING_PAYMENT', 'NOT_SUBMITTED', 'PAYMENT_REVIEW'].includes(value)) return 'warning';
  return 'info';
}
export const inr = amount => Number(amount).toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });
