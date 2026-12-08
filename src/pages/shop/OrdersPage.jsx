import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import { listOrders } from '../../api/commerce'
import { Alert, ShopShell, StatusBadge, btnPrimary } from './shopShared'
import { inr } from './shopUtils'

const PAGE_SIZE = 10 // backend page size

/** /orders — the signed-in customer's orders, newest first. */
export default function OrdersPage() {
  const { isLoggedIn, ready } = useAuth()
  const location = useLocation()
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isLoggedIn) return undefined
    let live = true
    listOrders(page)
      .then((d) => live && setData(d))
      .catch((err) => live && setError(err.message))
    return () => {
      live = false
    }
  }, [isLoggedIn, page])

  if (!ready) return <ShopShell eyebrow="Account" title="Loading…" />
  if (!isLoggedIn) return <Navigate to="/login" replace state={{ from: location.pathname }} />

  const rows = data?.rows || []
  const pages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1

  return (
    <ShopShell eyebrow="Account" title="My orders">
      {error && <Alert>{error}</Alert>}
      {!data && !error && <p className="text-[#8C7F76]">Loading your orders…</p>}
      {data && !rows.length && (
        <div>
          <p className="text-[#6B615B]">You haven’t ordered anything yet.</p>
          <Link to="/paintings" className={`${btnPrimary} mt-6`}>Start shopping</Link>
        </div>
      )}
      {rows.length > 0 && (
        <ul className="divide-y divide-[#EDE6DA] border-y border-[#EDE6DA]">
          {rows.map((o) => (
            <li key={o.id}>
              <Link to={`/orders/${o.id}`} className="flex flex-wrap items-center gap-4 py-5 hover:bg-[#FAF6F0] px-2 rounded-xl" data-order-row={o.id}>
                <div className="flex -space-x-3">
                  {o.items.slice(0, 3).map((it) => (it.image ? <img key={it.id} src={it.image} alt="" className="w-14 h-14 rounded-xl object-cover ring-2 ring-[#FFFDF9]" /> : null))}
                </div>
                <div className="flex-1 min-w-[12rem]">
                  <p className="font-semibold text-[#221C19]">Order {o.number}</p>
                  <p className="text-[13px] text-[#8C7F76]">
                    {new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · {o.items.length} {o.items.length === 1 ? 'item' : 'items'}
                  </p>
                </div>
                <StatusBadge status={o.status} />
                <p className="w-28 text-right font-semibold">{inr(o.total)}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {pages > 1 && (
        <div className="mt-6 flex gap-3">
          {page > 1 && <button type="button" onClick={() => setPage((p) => p - 1)} className="underline cursor-pointer">Newer</button>}
          {page < pages && <button type="button" onClick={() => setPage((p) => p + 1)} className="underline cursor-pointer">Older</button>}
        </div>
      )}
    </ShopShell>
  )
}
