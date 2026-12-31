// Format an ISO timestamp into a compact "Last seen 5 min ago · 31 Dec, 03:15 pm" label.
export function formatLastSeen(value) {
  if (!value) return 'Offline'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return 'Offline'

  const diffSec = Math.max(0, Math.floor((Date.now() - d.getTime()) / 1000))
  let ago
  if (diffSec < 60) ago = 'just now'
  else if (diffSec < 3600) ago = `${Math.floor(diffSec / 60)}m ago`
  else if (diffSec < 86400) ago = `${Math.floor(diffSec / 3600)}h ago`
  else if (diffSec < 86400 * 7) ago = `${Math.floor(diffSec / 86400)}d ago`
  else ago = `${Math.floor(diffSec / (86400 * 7))}w ago`

  const datePart = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
  const timePart = d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
  return ago === 'just now' ? `Last seen just now · ${datePart}` : `Last seen ${ago} · ${datePart}, ${timePart}`
}
