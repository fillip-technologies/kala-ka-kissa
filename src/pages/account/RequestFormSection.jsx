import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import SellingPricePreview from '../../components/common/SellingPricePreview'
import { resolveAssetUrls } from '../../admin/shared/apiEndpoints.js'
import { newIdempotencyKey, submitRequest, uploadRequestImages } from '../../api/requests'
import { Alert, btnGhost, btnPrimary, inputCls } from '../shop/shopShared'
import {
  ALLOWED_IMAGE_TYPES,
  CONDITION_OPTIONS,
  KIND_LABEL,
  MAX_IMAGE_BYTES,
  MAX_IMAGES,
  buildRequestPayload,
  indiaTodayIso,
  matchesArtistCategoryGroup,
  validateRequestDraft,
} from './requestHelpers'

function createInitialDraft(kind = 'SELL', defaultPhone = '') {
  const isSale = kind === 'SELL' || kind === 'SECOND_HAND'
  return {
    title: '',
    message: '',
    categoryKind: isSale ? 'painting' : 'other',
    categoryId: '',
    artistId: '',
    artistQuery: '',
    price: '',
    quantity: '1',
    condition: kind === 'SECOND_HAND' ? 'USED_GOOD' : 'NEW',
    material: '',
    size: '',
    contactPhone: defaultPhone || '',
    ownershipNote: '',
    images: [],
    scheduledDate: '',
    location: '',
    duration: '',
    brandName: '',
    proposal: '',
    website: '',
    consent: false,
  }
}

/**
 * Dynamic "Submit New Request" form driven by active RequestTypes from GET /api/request-types
 * and options from GET /api/requests/options.
 * Preserves Idempotency-Key across identical retries and prevents duplicate submissions.
 */
export default function RequestFormSection({
  types,
  typesLoading,
  typesError,
  onReloadTypes,
  options,
  optionsLoading,
  optionsError,
  onReloadOptions,
  onCreated,
  onUnauthorized,
  onGoToRequests,
}) {
  const { phone: profilePhone } = useAuth()
  const [selectedTypeId, setSelectedTypeId] = useState('')
  const [draft, setDraft] = useState(() => createInitialDraft('SELL', profilePhone))

  useEffect(() => {
    if (profilePhone) {
      setDraft((prev) => (prev.contactPhone ? prev : { ...prev, contactPhone: profilePhone }))
    }
  }, [profilePhone])
  const [fieldErrors, setFieldErrors] = useState({})
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [canRetrySubmit, setCanRetrySubmit] = useState(false)
  const [createdResult, setCreatedResult] = useState(null)

  // Stores { key, bodyText } for idempotent retries of an unchanged failed submission.
  const idempotencyRef = useRef(null)
  const fileInputRef = useRef(null)

  // `?request=BOOK_ARTIST` / `?request=COLLABORATION` (from the Opportunities "Book an artist"
  // section or the /collaborate page) preselects the first active type of that kind once the
  // types have loaded; an optional `&title=` prefills the request title.
  const [searchParams] = useSearchParams()
  const requestedKind = searchParams.get('request')
  const requestedTitle = (searchParams.get('title') || '').slice(0, 191)
  const [preselectDone, setPreselectDone] = useState(false)
  if (!preselectDone && !selectedTypeId && requestedKind && types.length) {
    setPreselectDone(true)
    const match = types.find((t) => t.kind === requestedKind)
    if (match) {
      setSelectedTypeId(String(match.id))
      setDraft({ ...createInitialDraft(match.kind, profilePhone), ...(requestedTitle ? { title: requestedTitle } : {}) })
    }
  }

  // Select the matching active type or fall back to the first active type.
  const activeType = types.find((t) => String(t.id) === String(selectedTypeId)) || types[0] || null

  const selectType = (type) => {
    setSelectedTypeId(String(type.id))
    setDraft(createInitialDraft(type.kind, profilePhone))
    setFieldErrors({})
    setSubmitError('')
    setUploadError('')
    setCanRetrySubmit(false)
    setCreatedResult(null)
    idempotencyRef.current = null
  }

  const updateField = (name, value) => {
    setDraft((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'categoryKind' ? { categoryId: '', artistId: '' } : {}),
    }))
    setFieldErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev))
    setSubmitError('')
    setCanRetrySubmit(false)
  }

  const handleFileChange = async (event) => {
    const picked = Array.from(event.target.files || [])
    event.target.value = ''
    if (!picked.length) return

    setUploadError('')
    if (draft.images.length + picked.length > MAX_IMAGES) {
      setUploadError(`You can attach at most ${MAX_IMAGES} artwork images.`)
      return
    }

    for (const file of picked) {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        setUploadError(`“${file.name}” must be a JPG, PNG, or WebP image.`)
        return
      }
      if (file.size > MAX_IMAGE_BYTES) {
        setUploadError(`“${file.name}” exceeds the 5 MB per-image limit.`)
        return
      }
    }

    setUploading(true)
    try {
      const uploadedPaths = await uploadRequestImages(picked)
      setDraft((prev) => ({
        ...prev,
        images: [...prev.images, ...uploadedPaths].slice(0, MAX_IMAGES),
      }))
      setFieldErrors((prev) => ({ ...prev, images: undefined }))
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.()
        setUploadError('Your session has expired. Please log in again and retry the upload.')
      } else {
        setUploadError(err.message || 'Image upload failed. Please try again.')
      }
    } finally {
      setUploading(false)
    }
  }

  const removeImage = (index) => {
    setDraft((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }))
  }

  const performSubmit = async (payload) => {
    const bodyText = JSON.stringify(payload)
    if (!idempotencyRef.current || idempotencyRef.current.bodyText !== bodyText) {
      idempotencyRef.current = { key: newIdempotencyKey(), bodyText }
    }

    setSubmitting(true)
    setSubmitError('')
    setCanRetrySubmit(false)

    try {
      const result = await submitRequest(payload, idempotencyRef.current.key)
      idempotencyRef.current = null
      setCreatedResult(result)
      setDraft(createInitialDraft(activeType.kind))
      setFieldErrors({})
      onCreated?.(result.row)
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.()
        setSubmitError('Your session has expired. Please log in again — your draft is still here.')
        return
      }
      if (err.status === 409) {
        // Could be disabled type or key mismatch; refresh types & allow fresh attempt if needed.
        onReloadTypes?.()
        if (err.message?.toLowerCase().includes('idempotency-key')) {
          idempotencyRef.current = null
        }
      }
      // Network/timeout/5xx failures can safely be retried with the exact same Idempotency-Key.
      if (!err.status || err.status >= 500) {
        setCanRetrySubmit(true)
      }
      setSubmitError(err.message || 'Could not submit your request. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!activeType || submitting || uploading) return

    const errs = validateRequestDraft(draft, activeType.kind)
    setFieldErrors(errs)
    setSubmitError('')
    if (Object.keys(errs).length) return

    const payload = buildRequestPayload(activeType, draft)
    await performSubmit(payload)
  }

  const handleRetrySubmit = async () => {
    if (!activeType || submitting || uploading) return
    const errs = validateRequestDraft(draft, activeType.kind)
    if (Object.keys(errs).length) {
      setFieldErrors(errs)
      return
    }
    await performSubmit(buildRequestPayload(activeType, draft))
  }

  if (typesLoading || optionsLoading) {
    return (
      <div className="rounded-2xl border border-[#E8DDCF] bg-white p-8 text-[#6B615B]">
        Loading request types and form options…
      </div>
    )
  }

  if (typesError || optionsError) {
    return (
      <div className="space-y-4">
        <Alert>{typesError || optionsError}</Alert>
        <button
          type="button"
          className={btnGhost}
          onClick={() => {
            if (typesError) onReloadTypes?.()
            if (optionsError) onReloadOptions?.()
          }}
        >
          Retry loading form
        </button>
      </div>
    )
  }

  if (!types.length || !activeType) {
    return (
      <div className="rounded-2xl border border-[#E8DDCF] bg-white p-8 text-[#6B615B]">
        <p className="font-semibold text-[#221C19]">No active request types right now</p>
        <p className="mt-1 text-[14px]">
          New request submissions are temporarily unavailable. You can still check your existing request history.
        </p>
      </div>
    )
  }

  const kind = activeType.kind
  const isSale = kind === 'SELL' || kind === 'SECOND_HAND'
  const categoryOptions =
    draft.categoryKind === 'painting'
      ? options?.categories?.painting || []
      : draft.categoryKind === 'craft'
        ? options?.categories?.craft || []
        : []
  const artistOptions = options?.artists || []
  const groupMatchedArtists =
    kind === 'BOOK_ARTIST'
      ? artistOptions.filter((artist) => matchesArtistCategoryGroup(artist, draft.categoryKind))
      : artistOptions
  const normalizedArtistQuery = (draft.artistQuery || '').trim().toLowerCase()
  const filteredArtists =
    kind === 'BOOK_ARTIST' && normalizedArtistQuery
      ? groupMatchedArtists.filter((artist) =>
          [artist.artist_name, artist.work_type, artist.artForm, artist.district_name, artist.state_name]
            .filter(Boolean)
            .some((field) => String(field).toLowerCase().includes(normalizedArtistQuery)),
        )
      : groupMatchedArtists
  const todayIndia = indiaTodayIso()

  if (createdResult?.row) {
    const row = createdResult.row
    return (
      <div className="rounded-2xl border border-[#E8DDCF] bg-white p-8 sm:p-10" role="status">
        <span className="inline-block px-3 py-1 rounded-full bg-[#FFF4E0] text-[#9A5B00] text-[12px] font-semibold">
          {row.status}
        </span>
        <h2 className="mt-4 font-master-heading text-3xl text-[#1C1613]">
          {createdResult.existing ? 'Request already recorded' : 'Request submitted for review'}
        </h2>
        <p className="mt-2 text-[15px] text-[#6B615B]">
          Reference: <span className="font-mono font-semibold text-[#221C19]">{row.displayReference || row.reference}</span> ·{' '}
          <span>{row.typeSnapshot?.name}</span>
        </p>
        <p className="mt-3 text-[14px] leading-relaxed text-[#6B615B]">
          Every submission is reviewed individually by our team. Approved artwork sale requests are listed in Shop
          Paintings or Shop Crafts (where you can update price and stock); artist bookings and collaborations are
          reviewed as individual requests.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={onGoToRequests} className={btnPrimary}>
            View in My Requests
          </button>
          <button
            type="button"
            onClick={() => setCreatedResult(null)}
            className={btnGhost}
          >
            Submit another request
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Step 1: Choose dynamic active request type */}
      <section aria-labelledby="req-type-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <div>
            <h2 id="req-type-heading" className="font-master-body font-bold text-xl text-[#1C1613]">
              1. Choose a request type
            </h2>
            <p className="mt-1 text-[14px] text-[#6B615B]">
              Each submission starts as pending and is reviewed separately by our team.
            </p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {types.map((type) => {
            const selected = String(type.id) === String(activeType.id)
            return (
              <button
                key={type.id}
                type="button"
                onClick={() => selectType(type)}
                aria-pressed={selected}
                className={`text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                  selected
                    ? 'border-[#904528] bg-[#904528]/[0.06] shadow-[0_14px_28px_-18px_rgba(144,69,40,0.65)]'
                    : 'border-[#E8DDCF] bg-white hover:border-[#904528]/50'
                }`}
              >
                <span className="inline-block px-2 py-0.5 rounded-full bg-[#F5EFE6] text-[11px] font-semibold uppercase tracking-wider text-[#904528]">
                  {KIND_LABEL[type.kind] || type.kind}
                </span>
                <p className="mt-2 font-master-body font-bold text-[16px] text-[#1C1613]">{type.name}</p>
                {type.description && (
                  <p className="mt-1 text-[13px] leading-snug text-[#6B615B]">{type.description}</p>
                )}
              </button>
            )
          })}
        </div>
      </section>

      {/* Step 2: Kind-specific request form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-[#E8DDCF] bg-white p-6 sm:p-8 space-y-6"
      >
        <div className="border-b border-[#EDE6DA] pb-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#904528]">
            {KIND_LABEL[kind] || kind}
          </p>
          <h2 className="mt-1 font-master-body font-bold text-xl text-[#1C1613]">{activeType.name}</h2>
          {activeType.description && (
            <p className="mt-1 text-[14px] text-[#6B615B]">{activeType.description}</p>
          )}
        </div>

        {submitError && (
          <div className="space-y-3">
            <Alert>{submitError}</Alert>
            {canRetrySubmit && (
              <button type="button" onClick={handleRetrySubmit} disabled={submitting} className={btnGhost}>
                {submitting ? 'Retrying…' : 'Retry same submission safely'}
              </button>
            )}
          </div>
        )}

        {/* Title & Message (common) */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="req-title" className="block text-[13px] font-semibold text-[#221C19] mb-1.5">
              Request title <span className="text-[#904528]">*</span>
            </label>
            <input
              id="req-title"
              type="text"
              maxLength={191}
              value={draft.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder={
                kind === 'SELL'
                  ? 'e.g. Original Mithila landscape painting'
                  : kind === 'SECOND_HAND'
                    ? 'e.g. Pre-owned terracotta vase'
                    : kind === 'BOOK_ARTIST'
                      ? 'e.g. Weekend pottery workshop booking'
                      : kind === 'COLLABORATION'
                        ? 'e.g. Festive craft showcase partnership'
                        : 'Short summary of your request'
              }
              className={inputCls}
            />
            {fieldErrors.title && <p className="mt-1.5 text-[12.5px] text-[#B4362F]">{fieldErrors.title}</p>}
          </div>

          {/* Category group & category (tailored per request kind) */}
          {kind !== 'COLLABORATION' && (
            <div className={kind === 'BOOK_ARTIST' ? 'sm:col-span-2' : ''}>
              <label htmlFor="req-category-kind" className="block text-[13px] font-semibold text-[#221C19] mb-1.5">
                Category group <span className="text-[#904528]">*</span>
              </label>
              <select
                id="req-category-kind"
                value={draft.categoryKind}
                onChange={(e) => updateField('categoryKind', e.target.value)}
                className={inputCls}
              >
                {kind === 'BOOK_ARTIST' ? (
                  <>
                    <option value="other">All / Other disciplines</option>
                    <option value="painting">Painting</option>
                    <option value="craft">Craft</option>
                  </>
                ) : (
                  <>
                    <option value="painting">Painting</option>
                    <option value="craft">Craft</option>
                    {!isSale && <option value="other">Other / Not applicable</option>}
                  </>
                )}
              </select>
              {kind === 'BOOK_ARTIST' && (
                <p className="mt-1 text-[12px] text-[#6B615B]">
                  The artist list below updates automatically based on the selected category group.
                </p>
              )}
              {fieldErrors.categoryKind && (
                <p className="mt-1.5 text-[12.5px] text-[#B4362F]">{fieldErrors.categoryKind}</p>
              )}
            </div>
          )}

          {(isSale || kind === 'OTHER') && (
            <div>
              <label htmlFor="req-category-id" className="block text-[13px] font-semibold text-[#221C19] mb-1.5">
                Category {isSale ? <span className="text-[#904528]">*</span> : '(optional)'}
              </label>
              <select
                id="req-category-id"
                disabled={draft.categoryKind === 'other'}
                value={draft.categoryId}
                onChange={(e) => updateField('categoryId', e.target.value)}
                className={`${inputCls} disabled:bg-[#F5F2EC] disabled:text-[#8C7F76]`}
              >
                <option value="">
                  {draft.categoryKind === 'other'
                    ? 'No category needed for Other'
                    : isSale
                      ? 'Select a category'
                      : 'None / Optional'}
                </option>
                {categoryOptions.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.category_name}
                  </option>
                ))}
              </select>
              {fieldErrors.categoryId && (
                <p className="mt-1.5 text-[12.5px] text-[#B4362F]">{fieldErrors.categoryId}</p>
              )}
            </div>
          )}
        </div>

        {/* SELL & SECOND_HAND fields */}
        {isSale && (
          <div className="space-y-5 border-t border-[#EDE6DA] pt-5">
            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <label htmlFor="req-price" className="block text-[13px] font-semibold text-[#221C19] mb-1.5">
                  Proposed price (₹) <span className="text-[#904528]">*</span>
                </label>
                <input
                  id="req-price"
                  type="text"
                  inputMode="decimal"
                  value={draft.price}
                  onChange={(e) => updateField('price', e.target.value)}
                  placeholder="e.g. 4000.00"
                  className={inputCls}
                />
                {fieldErrors.price && <p className="mt-1.5 text-[12.5px] text-[#B4362F]">{fieldErrors.price}</p>}
              </div>

              <div>
                <label htmlFor="req-quantity" className="block text-[13px] font-semibold text-[#221C19] mb-1.5">
                  Quantity <span className="text-[#904528]">*</span>
                </label>
                <input
                  id="req-quantity"
                  type="number"
                  min={1}
                  max={1000}
                  value={draft.quantity}
                  onChange={(e) => updateField('quantity', e.target.value)}
                  className={inputCls}
                />
                {fieldErrors.quantity && (
                  <p className="mt-1.5 text-[12.5px] text-[#B4362F]">{fieldErrors.quantity}</p>
                )}
              </div>

              <div>
                <label htmlFor="req-condition" className="block text-[13px] font-semibold text-[#221C19] mb-1.5">
                  Condition <span className="text-[#904528]">*</span>
                </label>
                <select
                  id="req-condition"
                  value={draft.condition}
                  onChange={(e) => updateField('condition', e.target.value)}
                  className={inputCls}
                >
                  {(CONDITION_OPTIONS[kind] || []).map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                {fieldErrors.condition && (
                  <p className="mt-1.5 text-[12.5px] text-[#B4362F]">{fieldErrors.condition}</p>
                )}
              </div>
            </div>

            <SellingPricePreview
              price={draft.price}
              category={
                kind === 'SECOND_HAND'
                  ? 'secondHandPainting'
                  : draft.categoryKind === 'craft'
                    ? 'handmadeCraft'
                    : 'originalPainting'
              }
            />

            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <label htmlFor="req-material" className="block text-[13px] font-semibold text-[#221C19] mb-1.5">
                  Material / medium <span className="text-[#904528]">*</span>
                </label>
                <input
                  id="req-material"
                  type="text"
                  maxLength={191}
                  value={draft.material}
                  onChange={(e) => updateField('material', e.target.value)}
                  placeholder="e.g. Acrylic on canvas"
                  className={inputCls}
                />
                {fieldErrors.material && (
                  <p className="mt-1.5 text-[12.5px] text-[#B4362F]">{fieldErrors.material}</p>
                )}
              </div>

              <div>
                <label htmlFor="req-size" className="block text-[13px] font-semibold text-[#221C19] mb-1.5">
                  Dimensions / size <span className="text-[#904528]">*</span>
                </label>
                <input
                  id="req-size"
                  type="text"
                  maxLength={191}
                  value={draft.size}
                  onChange={(e) => updateField('size', e.target.value)}
                  placeholder="e.g. 20 x 30 inches"
                  className={inputCls}
                />
                {fieldErrors.size && <p className="mt-1.5 text-[12.5px] text-[#B4362F]">{fieldErrors.size}</p>}
              </div>

              <div>
                <label htmlFor="req-contact-phone" className="block text-[13px] font-semibold text-[#221C19] mb-1.5">
                  Contact phone number <span className="text-[#904528]">*</span>
                </label>
                <input
                  id="req-contact-phone"
                  type="tel"
                  inputMode="tel"
                  maxLength={20}
                  value={draft.contactPhone}
                  onChange={(e) => updateField('contactPhone', e.target.value)}
                  placeholder="10–15 digit number"
                  className={inputCls}
                />
                {fieldErrors.contactPhone && <p className="mt-1.5 text-[12.5px] text-[#B4362F]">{fieldErrors.contactPhone}</p>}
              </div>
            </div>

            {kind === 'SECOND_HAND' && (
              <div>
                <label htmlFor="req-ownership" className="block text-[13px] font-semibold text-[#221C19] mb-1.5">
                  Ownership & provenance note <span className="text-[#904528]">*</span>
                </label>
                <textarea
                  id="req-ownership"
                  rows={3}
                  maxLength={2000}
                  value={draft.ownershipNote}
                  onChange={(e) => updateField('ownershipNote', e.target.value)}
                  placeholder="Tell us where and when you acquired this artwork (10–2000 characters)."
                  className={inputCls}
                />
                {fieldErrors.ownershipNote && (
                  <p className="mt-1.5 text-[12.5px] text-[#B4362F]">{fieldErrors.ownershipNote}</p>
                )}
              </div>
            )}

            {/* Artwork images upload */}
            <div>
              <label className="block text-[13px] font-semibold text-[#221C19] mb-1.5">
                Artwork images (1–6 photos) <span className="text-[#904528]">*</span>
              </label>
              <p className="text-[12.5px] text-[#6B615B] mb-3">
                JPG, PNG, or WebP only, max 5 MB per file. Only upload artwork photos (never identity documents or private agreements).
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploading || draft.images.length >= MAX_IMAGES}
                  onClick={() => fileInputRef.current?.click()}
                  className={btnGhost}
                >
                  {uploading
                    ? 'Uploading…'
                    : draft.images.length >= MAX_IMAGES
                      ? 'Maximum 6 images added'
                      : `Upload photos (${draft.images.length}/${MAX_IMAGES})`}
                </button>
              </div>

              {uploadError && <p className="mt-2 text-[12.5px] text-[#B4362F]">{uploadError}</p>}
              {fieldErrors.images && <p className="mt-2 text-[12.5px] text-[#B4362F]">{fieldErrors.images}</p>}

              {draft.images.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-3">
                  {draft.images.map((path, index) => (
                    <div
                      key={`${path}-${index}`}
                      className="relative w-24 h-24 rounded-xl border border-[#E8DDCF] bg-[#FAF6F0] overflow-hidden"
                    >
                      <img
                        src={resolveAssetUrls(path)}
                        alt={`Artwork upload ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        aria-label={`Remove image ${index + 1}`}
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-[#221C19]/80 text-white text-[12px] leading-none cursor-pointer hover:bg-[#B4362F]"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* BOOK_ARTIST fields */}
        {kind === 'BOOK_ARTIST' && (
          <div className="space-y-5 border-t border-[#EDE6DA] pt-5">
            {!artistOptions.length && (
              <Alert tone="warn">
                No active artist profiles are currently available for booking.
              </Alert>
            )}
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="req-artist-search" className="block text-[13px] font-semibold text-[#221C19] mb-1.5">
                  Select artist / craft artist <span className="text-[#904528]">*</span>
                </label>
                <div className="space-y-2">
                  <input
                    id="req-artist-search"
                    type="search"
                    value={draft.artistQuery}
                    onChange={(e) => updateField('artistQuery', e.target.value)}
                    placeholder="Search artist by name, discipline, or city…"
                    aria-label="Search artist by name, discipline, or city"
                    className={inputCls}
                  />
                  <select
                    id="req-artist-id"
                    aria-label="Choose artist or craft artist"
                    value={draft.artistId}
                    onChange={(e) => updateField('artistId', e.target.value)}
                    className={inputCls}
                  >
                    <option value="">
                      {filteredArtists.length
                        ? `Choose an artist (${filteredArtists.length} available)`
                        : 'No matching artists found'}
                    </option>
                    {filteredArtists.map((artist) => {
                      const discipline = [artist.work_type, artist.artForm].filter(Boolean).join(' · ')
                      const place = [artist.district_name, artist.state_name].filter(Boolean).join(', ')
                      return (
                        <option key={artist.id} value={artist.id}>
                          {artist.artist_name}
                          {discipline ? ` (${discipline})` : ''}
                          {place ? ` — ${place}` : ''}
                        </option>
                      )
                    })}
                  </select>
                </div>
                {artistOptions.length > 0 && filteredArtists.length === 0 && (
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[12px] text-[#6B615B]">
                    <span>No artists match the current group/search filter.</span>
                    {draft.artistQuery && (
                      <button
                        type="button"
                        onClick={() => updateField('artistQuery', '')}
                        className="font-semibold text-[#904528] underline cursor-pointer"
                      >
                        Clear search
                      </button>
                    )}
                    {draft.categoryKind !== 'other' && (
                      <button
                        type="button"
                        onClick={() => updateField('categoryKind', 'other')}
                        className="font-semibold text-[#904528] underline cursor-pointer"
                      >
                        Show all artists
                      </button>
                    )}
                  </div>
                )}
                {fieldErrors.artistId && (
                  <p className="mt-1.5 text-[12.5px] text-[#B4362F]">{fieldErrors.artistId}</p>
                )}
              </div>

              <div>
                <label htmlFor="req-date" className="block text-[13px] font-semibold text-[#221C19] mb-1.5">
                  Preferred date (India time) <span className="text-[#904528]">*</span>
                </label>
                <input
                  id="req-date"
                  type="date"
                  min={todayIndia}
                  value={draft.scheduledDate}
                  onChange={(e) => updateField('scheduledDate', e.target.value)}
                  className={inputCls}
                />
                {fieldErrors.scheduledDate && (
                  <p className="mt-1.5 text-[12.5px] text-[#B4362F]">{fieldErrors.scheduledDate}</p>
                )}
              </div>

              <div>
                <label htmlFor="req-location" className="block text-[13px] font-semibold text-[#221C19] mb-1.5">
                  Location / venue <span className="text-[#904528]">*</span>
                </label>
                <input
                  id="req-location"
                  type="text"
                  maxLength={500}
                  value={draft.location}
                  onChange={(e) => updateField('location', e.target.value)}
                  placeholder="e.g. Delhi community hall"
                  className={inputCls}
                />
                {fieldErrors.location && (
                  <p className="mt-1.5 text-[12.5px] text-[#B4362F]">{fieldErrors.location}</p>
                )}
              </div>

              <div>
                <label htmlFor="req-duration" className="block text-[13px] font-semibold text-[#221C19] mb-1.5">
                  Duration <span className="text-[#904528]">*</span>
                </label>
                <input
                  id="req-duration"
                  type="text"
                  maxLength={191}
                  value={draft.duration}
                  onChange={(e) => updateField('duration', e.target.value)}
                  placeholder="e.g. 2 hours"
                  className={inputCls}
                />
                {fieldErrors.duration && (
                  <p className="mt-1.5 text-[12.5px] text-[#B4362F]">{fieldErrors.duration}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="req-booking-price" className="block text-[13px] font-semibold text-[#221C19] mb-1.5">
                  Proposed artist fee / budget (₹, optional)
                </label>
                <input
                  id="req-booking-price"
                  type="text"
                  inputMode="decimal"
                  value={draft.price}
                  onChange={(e) => updateField('price', e.target.value)}
                  placeholder="e.g. 10000"
                  className={inputCls}
                />
                {fieldErrors.price && (
                  <p className="mt-1.5 text-[12.5px] text-[#B4362F]">{fieldErrors.price}</p>
                )}
                <SellingPricePreview price={draft.price} category="artistBooking" />
              </div>
            </div>
          </div>
        )}

        {/* COLLABORATION fields */}
        {kind === 'COLLABORATION' && (
          <div className="space-y-5 border-t border-[#EDE6DA] pt-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="req-brand" className="block text-[13px] font-semibold text-[#221C19] mb-1.5">
                  Brand / organisation name <span className="text-[#904528]">*</span>
                </label>
                <input
                  id="req-brand"
                  type="text"
                  maxLength={191}
                  value={draft.brandName}
                  onChange={(e) => updateField('brandName', e.target.value)}
                  placeholder="e.g. Example Brand"
                  className={inputCls}
                />
                {fieldErrors.brandName && (
                  <p className="mt-1.5 text-[12.5px] text-[#B4362F]">{fieldErrors.brandName}</p>
                )}
              </div>

              <div>
                <label htmlFor="req-website" className="block text-[13px] font-semibold text-[#221C19] mb-1.5">
                  Website (optional)
                </label>
                <input
                  id="req-website"
                  type="url"
                  maxLength={1000}
                  value={draft.website}
                  onChange={(e) => updateField('website', e.target.value)}
                  placeholder="https://brand.example.com"
                  className={inputCls}
                />
                {fieldErrors.website && (
                  <p className="mt-1.5 text-[12.5px] text-[#B4362F]">{fieldErrors.website}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="req-collab-artist" className="block text-[13px] font-semibold text-[#221C19] mb-1.5">
                  Specific artist to collaborate with (optional)
                </label>
                <select
                  id="req-collab-artist"
                  value={draft.artistId}
                  onChange={(e) => updateField('artistId', e.target.value)}
                  className={inputCls}
                >
                  <option value="">Open to recommendations / none specified</option>
                  {artistOptions.map((artist) => (
                    <option key={artist.id} value={artist.id}>
                      {artist.artist_name}
                      {artist.work_type ? ` (${artist.work_type})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="req-proposal" className="block text-[13px] font-semibold text-[#221C19] mb-1.5">
                  Collaboration proposal <span className="text-[#904528]">*</span>
                </label>
                <textarea
                  id="req-proposal"
                  rows={4}
                  maxLength={5000}
                  value={draft.proposal}
                  onChange={(e) => updateField('proposal', e.target.value)}
                  placeholder="Outline the campaign, exhibition, or partnership concept (10–5000 characters)."
                  className={inputCls}
                />
                {fieldErrors.proposal && (
                  <p className="mt-1.5 text-[12.5px] text-[#B4362F]">{fieldErrors.proposal}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="req-collab-price" className="block text-[13px] font-semibold text-[#221C19] mb-1.5">
                  Proposed collaboration budget (₹, optional)
                </label>
                <input
                  id="req-collab-price"
                  type="text"
                  inputMode="decimal"
                  value={draft.price}
                  onChange={(e) => updateField('price', e.target.value)}
                  placeholder="e.g. 25000"
                  className={inputCls}
                />
                {fieldErrors.price && (
                  <p className="mt-1.5 text-[12.5px] text-[#B4362F]">{fieldErrors.price}</p>
                )}
                <SellingPricePreview price={draft.price} category="brandCollaboration" />
              </div>
            </div>
          </div>
        )}

        {/* Message (common) */}
        <div className="border-t border-[#EDE6DA] pt-5">
          <label htmlFor="req-message" className="block text-[13px] font-semibold text-[#221C19] mb-1.5">
            Detailed message / notes <span className="text-[#904528]">*</span>
          </label>
          <textarea
            id="req-message"
            rows={4}
            maxLength={5000}
            value={draft.message}
            onChange={(e) => updateField('message', e.target.value)}
            placeholder="Share full details to help our team review this request (10–5000 characters)."
            className={inputCls}
          />
          {fieldErrors.message && <p className="mt-1.5 text-[12.5px] text-[#B4362F]">{fieldErrors.message}</p>}
        </div>

        {/* Consent (common) */}
        <div>
          <label className="flex items-start gap-2.5 text-[14px] text-[#3D3531] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={draft.consent}
              onChange={(e) => updateField('consent', e.target.checked)}
              className="mt-1 w-4 h-4 accent-[#904528]"
            />
            <span>
              I confirm these details are accurate and understand that this request will be reviewed individually by the
              Kala Ka Kissa team.
            </span>
          </label>
          {fieldErrors.consent && <p className="mt-1.5 text-[12.5px] text-[#B4362F]">{fieldErrors.consent}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-2">
          <button
            type="submit"
            disabled={submitting || uploading || (kind === 'BOOK_ARTIST' && !artistOptions.length)}
            className={btnPrimary}
          >
            {submitting ? 'Submitting request…' : 'Submit request for review'}
          </button>
          <span className="text-[12.5px] text-[#8C7F76]">
            Starts as <strong className="text-[#221C19]">PENDING</strong> until reviewed.
          </span>
        </div>
      </form>
    </div>
  )
}
