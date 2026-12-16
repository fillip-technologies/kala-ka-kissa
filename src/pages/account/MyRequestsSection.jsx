import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import SellingPricePreview from '../../components/common/SellingPricePreview'
import { resolveAssetUrls } from '../../admin/shared/apiEndpoints.js'
import {
  cancelMyRequest,
  getMyRequest,
  listMyRequests,
  toRelativeUploadPath,
  updateMyRequestListing,
  uploadRequestImages,
} from '../../api/requests'
import { Alert, btnGhost, btnPrimary, inputCls } from '../shop/shopShared'
import {
  ALLOWED_IMAGE_TYPES,
  CONDITION_OPTIONS,
  KIND_LABEL,
  MAX_IMAGE_BYTES,
  MAX_IMAGES,
  REQUEST_STATUS_META,
  formatIndiaDateTime,
  formatPayloadDetails,
} from './requestHelpers'

const PAGE_SIZE = 10

const shortRef = (value = '') => {
  const clean = String(value).replace(/^KKK-REQ-/i, '')
  return clean ? `#${clean.slice(0, 8).toUpperCase()}` : '—'
}

const KIND_ICON_PATH = {
  SELL: 'M4 5h16v14H4zM4 16l4-4 3 3 4-4 5 5',
  SECOND_HAND: 'M4 5h16v14H4zM4 16l4-4 3 3 4-4 5 5',
  BOOK_ARTIST: 'M20 4 10 14M9 13c-3 0-3 3-5 6 3 1 8 0 7-4',
  COLLABORATION: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  OTHER: 'M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2',
}

function RequestStatusBadge({ status }) {
  const [label, cls] = REQUEST_STATUS_META[status] || [status, 'bg-[#F3EEEA] text-[#7A6E66]']
  return <span className={`inline-block shrink-0 whitespace-nowrap px-3 py-1 rounded-full text-[11.5px] font-semibold tracking-wide ${cls}`}>{label}</span>
}

function initialListingDraft(row) {
  if (!row) return null
  const l = row.listing
  const p = row.payload || {}
  const kind = row.typeSnapshot?.kind
  const rawImages = l?.images?.length ? l.images : p.images || []
  return {
    title: l?.title ?? row.title ?? '',
    about: l?.about ?? row.message ?? '',
    price: String(l?.price ?? p.price ?? ''),
    stock: String(l?.stock ?? p.quantity ?? 1),
    size: l?.size ?? p.size ?? '',
    material: l?.material ?? p.material ?? '',
    condition: l?.condition || p.condition || (kind === 'SECOND_HAND' ? 'USED_GOOD' : 'NEW'),
    ownershipNote: l?.ownershipNote ?? p.ownershipNote ?? '',
    images: rawImages.map(toRelativeUploadPath).filter(Boolean),
    active: l ? Boolean(l.active) : true,
  }
}

/**
 * Customer's own request history, filters, pagination, detail drawer,
 * admin review notes/history, pending cancellation, and approved artwork listing editor.
 */
export default function MyRequestsSection({
  activeTypes,
  options,
  refreshToken,
  initialTypeId = '',
  initialStatus = '',
  onUnauthorized,
  onCancelled,
  onStartNew,
}) {
  const [filter, setFilter] = useState(() => ({
    status: initialStatus,
    typeId: initialTypeId,
    categoryKind: '',
    categoryId: '',
    period: '',
    from: '',
    to: '',
    page: 1,
  }))
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

  const [selectedId, setSelectedId] = useState(null)
  const [detail, setDetail] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState('')
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [actionNotice, setActionNotice] = useState('')

  const [listingDraft, setListingDraft] = useState(null)
  const [listingUploading, setListingUploading] = useState(false)
  const [listingSaving, setListingSaving] = useState(false)
  const [listingError, setListingError] = useState('')
  const [listingNotice, setListingNotice] = useState('')
  const listingFileRef = useRef(null)

  const incompleteDates = filter.period === 'custom' && Boolean(filter.from) !== Boolean(filter.to)
  const invalidCustomOrder =
    filter.period === 'custom' && filter.from && filter.to && filter.from > filter.to

  const queryParams = useMemo(() => {
    const params = {
      status: filter.status,
      typeId: filter.typeId,
      categoryKind: filter.categoryKind,
      categoryId: filter.categoryId,
      page: filter.page,
    }
    if (filter.period && filter.period !== 'custom') {
      params.period = filter.period
    } else if (filter.period === 'custom' && filter.from && filter.to) {
      params.from = filter.from
      params.to = filter.to
    }
    return params
  }, [filter])

  useEffect(() => {
    if (incompleteDates || invalidCustomOrder) return undefined
    let live = true
    listMyRequests(queryParams)
      .then((res) => {
        if (!live) return
        setData(res)
        setError('')
      })
      .catch((err) => {
        if (!live) return
        if (err.status === 401) {
          onUnauthorized?.()
          setError('Your session expired. Please log in again to view your requests.')
        } else {
          setError(err.message || 'Could not load your requests.')
        }
      })
      .finally(() => {
        if (live) setLoading(false)
      })
    return () => {
      live = false
    }
  }, [queryParams, incompleteDates, invalidCustomOrder, refreshToken, reloadTick, onUnauthorized])

  const retryList = () => {
    setLoading(true)
    setError('')
    setReloadTick((v) => v + 1)
  }

  const openDetail = useCallback(
    async (id) => {
      setSelectedId(id)
      setDetailLoading(true)
      setDetailError('')
      setConfirmCancel(false)
      setActionNotice('')
      setListingError('')
      setListingNotice('')
      try {
        const row = await getMyRequest(id)
        setDetail(row)
        setListingDraft(initialListingDraft(row))
      } catch (err) {
        if (err.status === 401) {
          onUnauthorized?.()
          setDetailError('Your session expired. Please log in again.')
        } else {
          setDetailError(err.message || 'Could not load request details.')
        }
      } finally {
        setDetailLoading(false)
      }
    },
    [onUnauthorized]
  )

  const handleCancel = async () => {
    if (!detail || cancelling) return
    setCancelling(true)
    setDetailError('')
    setActionNotice('')
    try {
      const res = await cancelMyRequest(detail.id, detail.version)
      setDetail(res.row)
      setConfirmCancel(false)
      setActionNotice(res.message || 'Request cancelled.')
      retryList()
      onCancelled?.()
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.()
        setDetailError('Your session expired. Please log in again.')
      } else if (err.status === 409) {
        setDetailError(err.message || 'This request was already updated. Showing latest status.')
        setConfirmCancel(false)
        await openDetail(detail.id)
        retryList()
        onCancelled?.()
      } else {
        setDetailError(err.message || 'Could not cancel this request.')
      }
    } finally {
      setCancelling(false)
    }
  }

  const updateListingField = (name, value) => {
    setListingDraft((prev) => (prev ? { ...prev, [name]: value } : prev))
    setListingError('')
    setListingNotice('')
  }

  const handleListingImageUpload = async (event) => {
    const picked = Array.from(event.target.files || [])
    event.target.value = ''
    if (!picked.length || !listingDraft) return

    setListingError('')
    if (listingDraft.images.length + picked.length > MAX_IMAGES) {
      setListingError(`You can attach at most ${MAX_IMAGES} artwork images.`)
      return
    }
    for (const file of picked) {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        setListingError(`“${file.name}” must be a JPG, PNG, or WebP image.`)
        return
      }
      if (file.size > MAX_IMAGE_BYTES) {
        setListingError(`“${file.name}” exceeds the 5 MB per-image limit.`)
        return
      }
    }

    setListingUploading(true)
    try {
      const uploaded = await uploadRequestImages(picked)
      setListingDraft((prev) =>
        prev ? { ...prev, images: [...prev.images, ...uploaded].slice(0, MAX_IMAGES) } : prev
      )
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.()
        setListingError('Your session expired. Please log in again.')
      } else {
        setListingError(err.message || 'Image upload failed.')
      }
    } finally {
      setListingUploading(false)
    }
  }

  const handleListingSave = async (event) => {
    event.preventDefault()
    if (!detail || !listingDraft || listingSaving || listingUploading) return
    setListingError('')
    setListingNotice('')

    const kind = detail.typeSnapshot?.kind
    const title = listingDraft.title.trim()
    const about = listingDraft.about.trim()
    const priceText = String(listingDraft.price || '').trim()
    const priceNum = Number(priceText)
    const stockNum = Number(listingDraft.stock)
    const reserved = Number(detail.listing?.reservedStock || 0)

    if (title.length < 3 || title.length > 191) {
      setListingError('Enter a product title between 3 and 191 characters.')
      return
    }
    if (about.length < 10 || about.length > 5000) {
      setListingError('Enter a description between 10 and 5000 characters.')
      return
    }
    if (!/^\d{1,6}(\.\d{1,2})?$/.test(priceText) || !Number.isFinite(priceNum) || priceNum < 0.01 || priceNum > 999999.99) {
      setListingError('Enter a valid price between 0.01 and 999999.99 (max 2 decimals).')
      return
    }
    if (String(listingDraft.stock).trim() === '' || !Number.isSafeInteger(stockNum) || stockNum < 0 || stockNum > 1000) {
      setListingError('Enter a whole quantity between 0 and 1000.')
      return
    }
    if (stockNum < reserved) {
      setListingError(`Quantity cannot be lower than reserved order units (${reserved} reserved).`)
      return
    }
    if (listingDraft.size.trim().length > 191 || listingDraft.material.trim().length > 191) {
      setListingError('Size and material must each be 191 characters or fewer.')
      return
    }
    if (kind === 'SECOND_HAND' && listingDraft.ownershipNote.trim().length < 10) {
      setListingError('Ownership note must be between 10 and 2000 characters.')
      return
    }
    if (!listingDraft.images.length || listingDraft.images.length > MAX_IMAGES) {
      setListingError('Keep between 1 and 6 artwork images.')
      return
    }

    const body = {
      title,
      about,
      price: priceText,
      stock: stockNum,
      size: listingDraft.size.trim(),
      material: listingDraft.material.trim(),
      condition: listingDraft.condition,
      active: Boolean(listingDraft.active),
      images: listingDraft.images,
      ...(kind === 'SECOND_HAND' ? { ownershipNote: listingDraft.ownershipNote.trim() } : {}),
    }

    setListingSaving(true)
    try {
      const res = await updateMyRequestListing(detail.id, body)
      setDetail(res.row)
      setListingDraft(initialListingDraft(res.row))
      setListingNotice(res.message || 'Listing details updated.')
      retryList()
      onCancelled?.()
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.()
        setListingError('Your session expired. Please log in again.')
      } else {
        setListingError(err.message || 'Could not update listing details.')
        if (err.status === 409) {
          await openDetail(detail.id)
          retryList()
        }
      }
    } finally {
      setListingSaving(false)
    }
  }

  // Combine active types with any inactive types seen in loaded history rows so older types remain filterable.
  const filterTypes = useMemo(() => {
    const map = new Map()
    for (const t of activeTypes || []) {
      map.set(String(t.id), { id: t.id, name: t.name, active: true })
    }
    for (const row of data?.rows || []) {
      const key = String(row.typeId)
      if (!map.has(key) && row.typeSnapshot?.name) {
        map.set(key, { id: row.typeId, name: `${row.typeSnapshot.name} (inactive)`, active: false })
      }
    }
    return Array.from(map.values())
  }, [activeTypes, data])

  const categoryChoices =
    filter.categoryKind === 'painting'
      ? options?.categories?.painting || []
      : filter.categoryKind === 'craft'
        ? options?.categories?.craft || []
        : []

  const changeFilter = (name, value) => {
    setLoading(true)
    setError('')
    setFilter((prev) => ({
      ...prev,
      [name]: value,
      page: 1,
      ...(name === 'categoryKind' ? { categoryId: '' } : {}),
      ...(name === 'period' && value !== 'custom' ? { from: '', to: '' } : {}),
    }))
  }

  const clearFilters = () => {
    setLoading(true)
    setError('')
    setFilter({
      status: '',
      typeId: '',
      categoryKind: '',
      categoryId: '',
      period: '',
      from: '',
      to: '',
      page: 1,
    })
  }

  const rows = data?.rows || []
  const total = data?.total ?? 0
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const hasFilters = Boolean(
    filter.status || filter.typeId || filter.categoryKind || filter.categoryId || filter.period
  )
  const isSaleDetail =
    detail?.status === 'APPROVED' && ['SELL', 'SECOND_HAND'].includes(detail?.typeSnapshot?.kind)

  return (
    <div className="space-y-6">
      {/* Section Header & Status Pills */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-master-body font-bold text-xl text-[#1C1613]">My Requests</h2>
          <p className="mt-1 text-[14px] text-[#6B615B]">
            Track review updates, cancel pending requests, or manage live prices and stock for approved artworks.
          </p>
        </div>
        {hasFilters && (
          <button type="button" onClick={clearFilters} className="text-[13px] font-semibold text-[#904528] hover:underline cursor-pointer">
            Reset all filters
          </button>
        )}
      </div>

      {/* Filter bar: Quick status pills + 1-line 4-column secondary filters */}
      <div className="rounded-2xl border border-[#E8DDCF] bg-white p-5 space-y-4 shadow-[0_6px_22px_-18px_rgba(34,28,25,0.25)]">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by status">
          {[
            ['', 'All'],
            ['PENDING', 'Pending review'],
            ['APPROVED', 'Approved'],
            ['REJECTED', 'Rejected'],
            ['CANCELLED', 'Cancelled'],
          ].map(([value, label]) => {
            const active = filter.status === value
            return (
              <button
                key={value || 'all'}
                type="button"
                onClick={() => changeFilter('status', value)}
                aria-pressed={active}
                className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#221C19] text-white shadow-sm'
                    : 'bg-[#FAF6F0] text-[#4F4640] hover:bg-[#EFE7DA]'
                }`}
              >
                {label}
              </button>
            )
          })}
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4 pt-3 border-t border-[#EDE6DA]">
          <div>
            <label htmlFor="mr-type" className="block text-[11.5px] font-semibold tracking-wide text-[#6B615B] mb-1.5">
              Request type
            </label>
            <select
              id="mr-type"
              value={filter.typeId}
              onChange={(e) => changeFilter('typeId', e.target.value)}
              className="w-full rounded-xl border border-[#E0D5C7] bg-white px-3.5 py-2.5 text-[14px] text-[#221C19] outline-none focus:border-[#904528] focus:ring-2 focus:ring-[#904528]/15"
            >
              <option value="">All types</option>
              {filterTypes.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="mr-cat-kind" className="block text-[11.5px] font-semibold tracking-wide text-[#6B615B] mb-1.5">
              Category group
            </label>
            <select
              id="mr-cat-kind"
              value={filter.categoryKind}
              onChange={(e) => changeFilter('categoryKind', e.target.value)}
              className="w-full rounded-xl border border-[#E0D5C7] bg-white px-3.5 py-2.5 text-[14px] text-[#221C19] outline-none focus:border-[#904528] focus:ring-2 focus:ring-[#904528]/15"
            >
              <option value="">All groups</option>
              <option value="painting">Painting</option>
              <option value="craft">Craft</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label htmlFor="mr-cat-id" className="block text-[11.5px] font-semibold tracking-wide text-[#6B615B] mb-1.5">
              Category
            </label>
            <select
              id="mr-cat-id"
              disabled={!['painting', 'craft'].includes(filter.categoryKind)}
              value={filter.categoryId}
              onChange={(e) => changeFilter('categoryId', e.target.value)}
              className="w-full rounded-xl border border-[#E0D5C7] bg-white px-3.5 py-2.5 text-[14px] text-[#221C19] outline-none focus:border-[#904528] focus:ring-2 focus:ring-[#904528]/15 disabled:bg-[#F5F2EC] disabled:text-[#8C7F76]"
            >
              <option value="">All categories</option>
              {categoryChoices.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.category_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="mr-period" className="block text-[11.5px] font-semibold tracking-wide text-[#6B615B] mb-1.5">
              Timeframe
            </label>
            <select
              id="mr-period"
              value={filter.period}
              onChange={(e) => changeFilter('period', e.target.value)}
              className="w-full rounded-xl border border-[#E0D5C7] bg-white px-3.5 py-2.5 text-[14px] text-[#221C19] outline-none focus:border-[#904528] focus:ring-2 focus:ring-[#904528]/15"
            >
              <option value="">All time</option>
              <option value="today">Today (IST)</option>
              <option value="week">Last 7 days</option>
              <option value="15days">Last 15 days</option>
              <option value="month">This calendar month</option>
              <option value="custom">Custom dates</option>
            </select>
          </div>

          {filter.period === 'custom' && (
            <>
              <div className="sm:col-span-2">
                <label htmlFor="mr-from" className="block text-[11.5px] font-semibold tracking-wide text-[#6B615B] mb-1.5">
                  From (IST)
                </label>
                <input
                  id="mr-from"
                  type="date"
                  value={filter.from}
                  onChange={(e) => changeFilter('from', e.target.value)}
                  className="w-full rounded-xl border border-[#E0D5C7] bg-white px-3.5 py-2.5 text-[14px] text-[#221C19] outline-none focus:border-[#904528] focus:ring-2 focus:ring-[#904528]/15"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="mr-to" className="block text-[11.5px] font-semibold tracking-wide text-[#6B615B] mb-1.5">
                  To (inclusive)
                </label>
                <input
                  id="mr-to"
                  type="date"
                  value={filter.to}
                  onChange={(e) => changeFilter('to', e.target.value)}
                  className="w-full rounded-xl border border-[#E0D5C7] bg-white px-3.5 py-2.5 text-[14px] text-[#221C19] outline-none focus:border-[#904528] focus:ring-2 focus:ring-[#904528]/15"
                />
              </div>
            </>
          )}
        </div>
      </div>

      {incompleteDates && (
        <Alert tone="warn">Select both From and To dates to apply a custom date range.</Alert>
      )}
      {invalidCustomOrder && (
        <Alert>The “From” date cannot be later than the “To” date.</Alert>
      )}
      {error && (
        <div className="space-y-3">
          <Alert>{error}</Alert>
          <button type="button" onClick={retryList} className={btnGhost}>
            Retry
          </button>
        </div>
      )}

      {/* List */}
      <div className="rounded-2xl border border-[#E8DDCF] bg-white overflow-hidden">
        {loading && !data ? (
          <p className="p-8 text-[#6B615B]">Loading your requests…</p>
        ) : !rows.length ? (
          <div className="p-8 text-center">
            <p className="font-semibold text-[#221C19]">
              {hasFilters ? 'No requests match these filters.' : 'You haven’t submitted any requests yet.'}
            </p>
            <p className="mt-1 text-[14px] text-[#6B615B]">
              {hasFilters
                ? 'Try clearing or widening your filters.'
                : 'Submit an artwork for sale, book an artist, or propose a brand collaboration.'}
            </p>
            <div className="mt-5 flex justify-center gap-3">
              {hasFilters && (
                <button type="button" onClick={clearFilters} className={btnGhost}>
                  Reset filters
                </button>
              )}
              {onStartNew && (
                <button type="button" onClick={onStartNew} className={btnPrimary}>
                  Submit a new request
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <ul className="divide-y divide-[#EDE6DA]">
              {rows.map((row) => {
                const isSelected = selectedId === row.id
                const latestReview = row.reviews?.length ? row.reviews[row.reviews.length - 1] : null
                const thumb = row.listing?.images?.[0] || row.payload?.images?.[0]
                const iconPath = KIND_ICON_PATH[row.typeSnapshot?.kind] || KIND_ICON_PATH.OTHER
                return (
                  <li
                    key={row.id}
                    className={`p-5 sm:p-6 transition-colors ${isSelected ? 'bg-[#FAF5EE]' : 'hover:bg-[#FAF6F0]/70'}`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex gap-4 min-w-0 flex-1">
                        {thumb ? (
                          <img
                            src={resolveAssetUrls(thumb)}
                            alt=""
                            onError={(e) => {
                              e.currentTarget.style.display = 'none'
                            }}
                            className="w-14 h-14 rounded-2xl object-cover shrink-0 border border-[#E8DDCF] bg-[#FAF6F0]"
                          />
                        ) : (
                          <div className="grid place-items-center w-14 h-14 rounded-2xl bg-[#FAF6F0] border border-[#E8DDCF] text-[#904528] shrink-0">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d={iconPath} />
                            </svg>
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span title={row.reference} className="px-2 py-0.5 rounded-md bg-[#F5EFE6] font-mono text-[11.5px] font-semibold text-[#6B615B]">
                              {row.displayReference || shortRef(row.reference)}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-[#904528]/10 text-[11.5px] font-semibold text-[#904528]">
                              {row.typeSnapshot?.name || KIND_LABEL[row.typeSnapshot?.kind] || 'Request'}
                            </span>
                            {row.status === 'APPROVED' && row.listing && (
                              <span className="px-2.5 py-0.5 rounded-full bg-[#E8F3EA] text-[11.5px] font-semibold text-[#2E6B3A]">
                                {row.listing.active ? 'Live in Shop' : 'Hidden in Shop'} · ₹
                                {Number(row.listing.price).toLocaleString('en-IN')} · {row.listing.availableStock} left
                              </span>
                            )}
                          </div>
                          <h3 className="mt-1.5 font-master-body font-bold text-[17px] leading-snug text-[#1C1613]">
                            {row.listing?.title || row.title}
                          </h3>
                          <p className="mt-1 text-[13px] text-[#6B615B]">
                            Submitted {formatIndiaDateTime(row.createdAt)}
                            {row.payload?.categoryName ? ` · ${row.payload.categoryName}` : ''}
                            {row.payload?.artistName ? ` · Artist: ${row.payload.artistName}` : ''}
                          </p>
                          {latestReview?.note && (
                            <p className="mt-3 text-[13px] text-[#3D3531] bg-[#FAF6F0] border-l-2 border-[#904528]/60 rounded-r-xl px-3.5 py-2">
                              <span className="font-semibold text-[#221C19]">Team note:</span> {latestReview.note}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2.5 shrink-0 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-[#EDE6DA]">
                        <RequestStatusBadge status={row.status} />
                        <div className="flex flex-wrap items-center gap-2">
                          {row.status === 'APPROVED' && row.listing && (
                            <a
                              href={row.listing.publicPath}
                              className="inline-flex items-center px-3 py-1.5 rounded-full border border-[#2E6B3A]/35 bg-[#E8F3EA]/60 text-[12.5px] font-semibold text-[#2E6B3A] hover:bg-[#E8F3EA] transition-colors"
                            >
                              Visit in Shop →
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => openDetail(row.id)}
                            className="inline-flex items-center px-3.5 py-1.5 rounded-full border border-[#E0D5C7] bg-white text-[12.5px] font-semibold text-[#221C19] hover:border-[#904528] hover:text-[#904528] transition-colors cursor-pointer"
                          >
                            {isSelected
                              ? 'Viewing details'
                              : row.status === 'APPROVED' && ['SELL', 'SECOND_HAND'].includes(row.typeSnapshot?.kind)
                                ? 'Manage listing'
                                : 'View details'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>

            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-t border-[#EDE6DA] bg-[#FFFDF9] text-[13.5px] text-[#6B615B]">
              <span>
                {total} {total === 1 ? 'request' : 'requests'} · Page {filter.page} of {totalPages}
              </span>
              {totalPages > 1 && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={filter.page <= 1 || loading}
                    onClick={() => {
                      setLoading(true)
                      setFilter((p) => ({ ...p, page: p.page - 1 }))
                    }}
                    className={btnGhost}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={filter.page >= totalPages || loading}
                    onClick={() => {
                      setLoading(true)
                      setFilter((p) => ({ ...p, page: p.page + 1 }))
                    }}
                    className={btnGhost}
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Selected Request Detail Panel */}
      {selectedId && (
        <section
          aria-labelledby="request-detail-heading"
          className="rounded-2xl border border-[#904528]/30 bg-white p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EDE6DA] pb-4">
            <div>
              <p className="text-[12px] font-mono text-[#8C7F76]">
                {detail?.displayReference || detail?.reference || `Request #${selectedId}`}
              </p>
              <h2 id="request-detail-heading" className="mt-1 font-master-body font-bold text-xl sm:text-2xl text-[#1C1613]">
                {detail?.listing?.title || detail?.title || 'Loading request…'}
              </h2>
            </div>
            <div className="flex items-center gap-3">
              {detail && <RequestStatusBadge status={detail.status} />}
              <button
                type="button"
                onClick={() => {
                  setSelectedId(null)
                  setDetail(null)
                  setListingDraft(null)
                  setDetailError('')
                  setConfirmCancel(false)
                }}
                className={btnGhost}
              >
                Close
              </button>
            </div>
          </div>

          {detailLoading && <p className="text-[#6B615B]">Loading request details…</p>}
          {actionNotice && <Alert tone="warn">{actionNotice}</Alert>}
          {detailError && <Alert>{detailError}</Alert>}

          {detail && !detailLoading && (
            <>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-[13.5px] text-[#6B615B]">
                <span>
                  <strong className="text-[#221C19]">Type:</strong> {detail.typeSnapshot?.name} (
                  {KIND_LABEL[detail.typeSnapshot?.kind] || detail.typeSnapshot?.kind})
                </span>
                <span>
                  <strong className="text-[#221C19]">Submitted:</strong> {formatIndiaDateTime(detail.createdAt)}
                </span>
                <span>
                  <strong className="text-[#221C19]">Last updated:</strong> {formatIndiaDateTime(detail.updatedAt)}
                </span>
              </div>

              {detail.status === 'APPROVED' && !isSaleDetail && (
                <Alert tone="warn">
                  Request approved as a review record. Our team handles artist booking confirmation or collaboration
                  follow-up separately.
                </Alert>
              )}

              {/* Full Seller Listing Editor for approved SELL / SECOND_HAND painting & craft requests */}
              {isSaleDetail && listingDraft && (
                <div className="rounded-2xl border border-[#C9DEC9] bg-[#F5FAF5] p-5 sm:p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2E6B3A]">
                        {detail.listing
                          ? `Shop ${detail.listing.productType === 'painting' ? 'Paintings' : 'Crafts'} Listing`
                          : 'Publish & Edit Shop Listing'}
                      </p>
                      {detail.listing ? (
                        <p className="mt-1 text-[14px] text-[#221C19]">
                          Current price: <strong>₹{Number(detail.listing.price).toLocaleString('en-IN', { maximumFractionDigits: 2 })}</strong>{' '}
                          · Quantity: <strong>{detail.listing.stock}</strong>
                          {detail.listing.reservedStock > 0 && (
                            <> ({detail.listing.reservedStock} reserved, {detail.listing.availableStock} available)</>
                          )}
                          {' '}· Status: <strong>{detail.listing.active ? 'Visible in Shop' : 'Hidden'}</strong>
                        </p>
                      ) : (
                        <p className="mt-1 text-[13.5px] text-[#3D3531]">
                          Click “Publish &amp; save shop listing” below to list this approved artwork in Shop{' '}
                          {detail.categoryKind === 'painting' ? 'Paintings' : 'Crafts'}.
                        </p>
                      )}
                    </div>
                    {detail.listing && (
                      <div className="flex flex-wrap gap-2">
                        <a href={detail.listing.publicPath} className={btnPrimary}>
                          Visit product page →
                        </a>
                        <a
                          href={detail.listing.productType === 'painting' ? '/paintings#collection' : '/crafts#products'}
                          className={btnGhost}
                        >
                          Browse Shop {detail.listing.productType === 'painting' ? 'Paintings' : 'Crafts'}
                        </a>
                      </div>
                    )}
                  </div>

                  {listingNotice && <Alert tone="warn">{listingNotice}</Alert>}
                  {listingError && <Alert>{listingError}</Alert>}

                  <form onSubmit={handleListingSave} noValidate className="space-y-4 pt-3 border-t border-[#D9EAD9]">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label htmlFor="mr-edit-title" className="block text-[12px] font-semibold uppercase tracking-wider text-[#2E6B3A] mb-1">
                          Product title
                        </label>
                        <input
                          id="mr-edit-title"
                          type="text"
                          maxLength={191}
                          value={listingDraft.title}
                          onChange={(e) => updateListingField('title', e.target.value)}
                          className={inputCls}
                        />
                      </div>

                      <div>
                        <label htmlFor="mr-listing-price" className="block text-[12px] font-semibold uppercase tracking-wider text-[#2E6B3A] mb-1">
                          Price (₹)
                        </label>
                        <input
                          id="mr-listing-price"
                          type="text"
                          inputMode="decimal"
                          value={listingDraft.price}
                          onChange={(e) => updateListingField('price', e.target.value)}
                          className={inputCls}
                        />
                      </div>

                      <div>
                        <label htmlFor="mr-listing-stock" className="block text-[12px] font-semibold uppercase tracking-wider text-[#2E6B3A] mb-1">
                          Quantity / stock
                        </label>
                        <input
                          id="mr-listing-stock"
                          type="number"
                          min={detail.listing?.reservedStock || 0}
                          max={1000}
                          value={listingDraft.stock}
                          onChange={(e) => updateListingField('stock', e.target.value)}
                          className={inputCls}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <SellingPricePreview price={listingDraft.price} />
                      </div>

                      <div>
                        <label htmlFor="mr-edit-size" className="block text-[12px] font-semibold uppercase tracking-wider text-[#2E6B3A] mb-1">
                          Size / dimensions
                        </label>
                        <input
                          id="mr-edit-size"
                          type="text"
                          maxLength={191}
                          value={listingDraft.size}
                          onChange={(e) => updateListingField('size', e.target.value)}
                          placeholder="e.g. 20 x 30 inches"
                          className={inputCls}
                        />
                      </div>

                      <div>
                        <label htmlFor="mr-edit-material" className="block text-[12px] font-semibold uppercase tracking-wider text-[#2E6B3A] mb-1">
                          Material / medium
                        </label>
                        <input
                          id="mr-edit-material"
                          type="text"
                          maxLength={191}
                          value={listingDraft.material}
                          onChange={(e) => updateListingField('material', e.target.value)}
                          placeholder="e.g. Acrylic on canvas"
                          className={inputCls}
                        />
                      </div>

                      <div>
                        <label htmlFor="mr-edit-condition" className="block text-[12px] font-semibold uppercase tracking-wider text-[#2E6B3A] mb-1">
                          Condition
                        </label>
                        <select
                          id="mr-edit-condition"
                          value={listingDraft.condition}
                          onChange={(e) => updateListingField('condition', e.target.value)}
                          className={inputCls}
                        >
                          {(CONDITION_OPTIONS[detail.typeSnapshot?.kind] || []).map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center pt-5">
                        <label className="flex items-center gap-2.5 text-[14px] font-medium text-[#221C19] cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={listingDraft.active}
                            onChange={(e) => updateListingField('active', e.target.checked)}
                            className="w-4 h-4 accent-[#2E6B3A]"
                          />
                          Visible in public Shop
                        </label>
                      </div>

                      {detail.typeSnapshot?.kind === 'SECOND_HAND' && (
                        <div className="sm:col-span-2">
                          <label htmlFor="mr-edit-ownership" className="block text-[12px] font-semibold uppercase tracking-wider text-[#2E6B3A] mb-1">
                            Ownership & provenance note
                          </label>
                          <textarea
                            id="mr-edit-ownership"
                            rows={2}
                            maxLength={2000}
                            value={listingDraft.ownershipNote}
                            onChange={(e) => updateListingField('ownershipNote', e.target.value)}
                            className={inputCls}
                          />
                        </div>
                      )}

                      <div className="sm:col-span-2">
                        <label htmlFor="mr-edit-about" className="block text-[12px] font-semibold uppercase tracking-wider text-[#2E6B3A] mb-1">
                          Description
                        </label>
                        <textarea
                          id="mr-edit-about"
                          rows={3}
                          maxLength={5000}
                          value={listingDraft.about}
                          onChange={(e) => updateListingField('about', e.target.value)}
                          className={inputCls}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <span className="block text-[12px] font-semibold uppercase tracking-wider text-[#2E6B3A] mb-2">
                          Artwork photos (1–6)
                        </span>
                        <div className="flex flex-wrap gap-3 mb-3">
                          {listingDraft.images.map((path, idx) => (
                            <div
                              key={`${path}-${idx}`}
                              className="relative w-20 h-20 rounded-xl border border-[#D9EAD9] bg-white overflow-hidden"
                            >
                              <img
                                src={resolveAssetUrls(path)}
                                alt={`Listing photo ${idx + 1}`}
                                className="w-full h-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  updateListingField(
                                    'images',
                                    listingDraft.images.filter((_, i) => i !== idx)
                                  )
                                }
                                aria-label={`Remove photo ${idx + 1}`}
                                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#221C19]/80 text-white text-[11px] leading-none cursor-pointer hover:bg-[#B4362F]"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                        <input
                          ref={listingFileRef}
                          type="file"
                          multiple
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleListingImageUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          disabled={listingUploading || listingDraft.images.length >= MAX_IMAGES}
                          onClick={() => listingFileRef.current?.click()}
                          className={btnGhost}
                        >
                          {listingUploading
                            ? 'Uploading…'
                            : listingDraft.images.length >= MAX_IMAGES
                              ? 'Max 6 photos'
                              : `+ Add photos (${listingDraft.images.length}/${MAX_IMAGES})`}
                        </button>
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={listingSaving || listingUploading}
                        className={btnPrimary}
                      >
                        {listingSaving
                          ? 'Saving changes…'
                          : detail.listing
                            ? 'Save shop listing changes'
                            : 'Publish & save shop listing'}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div>
                <h3 className="font-master-body text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[#6B615B] mb-2">
                  Submitted message
                </h3>
                <p className="text-[15px] leading-relaxed text-[#221C19] whitespace-pre-wrap">{detail.message}</p>
              </div>

              {formatPayloadDetails(detail).length > 0 && (
                <div>
                  <h3 className="font-master-body text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[#6B615B] mb-3">
                    Original submission snapshot
                  </h3>
                  <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2 rounded-2xl bg-[#FAF6F0] p-5 sm:p-6 border border-[#EDE6DA]">
                    {formatPayloadDetails(detail).map(([label, value]) => {
                      const wide =
                        label === 'Proposal' ||
                        label === 'Ownership note' ||
                        String(value).includes('\n') ||
                        String(value).length > 65
                      return (
                        <div key={label} className={wide ? 'sm:col-span-2 pt-2 border-t border-[#E8DDCF]/70' : ''}>
                          <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8C7F76]">
                            {label}
                          </dt>
                          <dd className="mt-1 text-[14.5px] leading-relaxed text-[#221C19] whitespace-pre-wrap break-words">
                            {label === 'Website' ? (
                              <a
                                href={value}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[#904528] underline underline-offset-4"
                              >
                                {value}
                              </a>
                            ) : (
                              value
                            )}
                          </dd>
                        </div>
                      )
                    })}
                  </dl>
                </div>
              )}

              {detail.payload?.images?.length > 0 && (
                <div>
                  <h3 className="font-master-body text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[#6B615B] mb-3">
                    Submitted images
                  </h3>
                  <div className="flex flex-wrap gap-3">
                    {detail.payload.images.map((imgUrl, idx) => {
                      const resolved = resolveAssetUrls(imgUrl)
                      return (
                        <a
                          key={`${imgUrl}-${idx}`}
                          href={resolved}
                          target="_blank"
                          rel="noreferrer"
                          className="block w-28 h-24 rounded-xl border border-[#E8DDCF] bg-[#FAF6F0] overflow-hidden hover:border-[#904528]"
                        >
                          <img
                            src={resolved}
                            alt={`Submitted artwork ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </a>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Review history */}
              <div>
                <h3 className="font-master-body text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[#6B615B] mb-3">
                  Review history & notes
                </h3>
                {detail.reviews?.length ? (
                  <ul className="space-y-3">
                    {detail.reviews.map((rev, idx) => (
                      <li
                        key={idx}
                        className="rounded-xl border border-[#EDE6DA] bg-[#FFFDF9] p-4 text-[14px]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <RequestStatusBadge status={rev.status} />
                            <span className="text-[12.5px] font-semibold text-[#6B615B]">
                              {rev.actorKind === 'admin' ? 'Reviewed by admin' : 'Customer action'}
                            </span>
                          </div>
                          <span className="text-[12.5px] text-[#8C7F76]">{formatIndiaDateTime(rev.at)}</span>
                        </div>
                        {rev.note && (
                          <p className="mt-2 text-[#221C19] whitespace-pre-wrap">{rev.note}</p>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[14px] text-[#6B615B]">
                    No decision yet. This request is still waiting for review.
                  </p>
                )}
              </div>

              {/* Cancel pending request */}
              {detail.status === 'PENDING' && (
                <div className="border-t border-[#EDE6DA] pt-4">
                  {!confirmCancel ? (
                    <button
                      type="button"
                      onClick={() => setConfirmCancel(true)}
                      className={`${btnGhost} text-[#B4362F] border-[#F0C9C2] hover:border-[#B4362F]`}
                    >
                      Cancel pending request
                    </button>
                  ) : (
                    <div className="rounded-xl border border-[#F0C9C2] bg-[#FDF3F1] p-4 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-[14px] text-[#9B2C22]">
                        Cancel this request? Cancelled requests cannot be reopened (you can submit a new one anytime).
                      </p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={cancelling}
                          onClick={handleCancel}
                          className="px-4 py-2 rounded-full bg-[#B4362F] text-white text-[13px] font-semibold hover:bg-[#932822] disabled:opacity-50 cursor-pointer"
                        >
                          {cancelling ? 'Cancelling…' : 'Confirm cancellation'}
                        </button>
                        <button
                          type="button"
                          disabled={cancelling}
                          onClick={() => setConfirmCancel(false)}
                          className={btnGhost}
                        >
                          Keep pending
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </section>
      )}
    </div>
  )
}
