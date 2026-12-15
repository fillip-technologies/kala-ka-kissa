import { ORDER_STATUS } from './shopUtils'

export function StatusBadge({ status }) {
  const [label, cls] = ORDER_STATUS[status] || [status, 'bg-[#F3EEEA] text-[#7A6E66]']
  return <span className={`inline-block shrink-0 whitespace-nowrap px-3 py-1 rounded-full text-[11.5px] font-semibold tracking-wide ${cls}`}>{label}</span>
}

export function ShopShell({ eyebrow, title, children }) {
  return (
    <main className="w-full font-master-body bg-[#FFFDF9] pt-32 sm:pt-40 pb-24 min-h-[70vh]">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-[#904528]">{eyebrow}</p>
        <h1 className="mt-2 font-master-heading text-4xl sm:text-5xl text-[#1C1613]">{title}</h1>
        <div className="mt-10">{children}</div>
      </div>
    </main>
  )
}

export function Alert({ children, tone = 'error' }) {
  const cls = tone === 'error' ? 'bg-[#FDF3F1] border-[#F0C9C2] text-[#9B2C22]' : 'bg-[#FFF8EC] border-[#F0DDB8] text-[#7A4D00]'
  return <div role={tone === 'error' ? 'alert' : 'status'} className={`rounded-xl border px-4 py-3 text-[14px] ${cls}`}>{children}</div>
}

export const btnPrimary = 'inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold tracking-wide uppercase text-white bg-[#904528] hover:bg-[#7b381e] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer'
export const btnGhost = 'inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-[#221C19] border border-[#E0D5C7] hover:border-[#904528] hover:text-[#904528] disabled:opacity-50 transition-colors cursor-pointer'
export const inputCls = 'w-full rounded-xl border border-[#E0D5C7] bg-white px-4 py-3 text-[15px] text-[#221C19] outline-none focus:border-[#904528] focus:ring-2 focus:ring-[#904528]/15'
