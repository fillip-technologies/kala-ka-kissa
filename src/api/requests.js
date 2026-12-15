// Public customer requests API wrapper.
// All endpoints require an active customer session (`kkk_user` HTTP-only cookie),
// except `getRequestTypes()` which returns active request types publicly.
import { apiRequest, endpoint, PUBLIC_ENDPOINTS } from './client'
import { newIdempotencyKey } from './commerce'

export { newIdempotencyKey }

/** Active request types (dynamic list configured in admin). */
export async function getRequestTypes() {
  const result = await apiRequest(PUBLIC_ENDPOINTS.REQUEST_TYPES)
  return Array.isArray(result.data) ? result.data : []
}

/** Active painting/craft categories and active artists for request forms/filters. */
export function getRequestOptions() {
  return apiRequest(PUBLIC_ENDPOINTS.REQUEST_OPTIONS)
}

/**
 * Strip origin if `resolveAssetUrls` prefixed one so `POST /api/requests` always receives
 * the backend-validated relative `/uploads/<uuid>.<ext>` path.
 */
export function toRelativeUploadPath(url) {
  if (typeof url !== 'string') return ''
  const match = url.match(/(\/uploads\/[a-f0-9-]{36}\.(?:jpg|png|webp))$/i)
  return match ? match[1] : url
}

/**
 * Upload 1-6 artwork images (JPEG, PNG, or WebP, max 5 MB each).
 * Returns relative `/uploads/...` paths required by `POST /api/requests`.
 */
export async function uploadRequestImages(files) {
  const form = new FormData()
  for (const file of files) {
    form.append('images', file)
  }
  const result = await apiRequest(PUBLIC_ENDPOINTS.REQUEST_IMAGES, {
    method: 'POST',
    body: form,
    timeout: 60000,
  })
  const raw = Array.isArray(result.images) ? result.images : []
  return raw.map(toRelativeUploadPath).filter(Boolean)
}

/**
 * Submit a new customer request.
 * Pass the same `idempotencyKey` when retrying an identical submission after a network failure.
 */
export function submitRequest(payload, idempotencyKey) {
  return apiRequest(PUBLIC_ENDPOINTS.REQUESTS, {
    method: 'POST',
    headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {},
    body: payload,
    timeout: 30000,
  })
}

/** List only the logged-in customer's requests (paginated, newest first). */
export function listMyRequests(params = {}) {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value))
    }
  }
  const query = search.toString()
  return apiRequest(query ? `${PUBLIC_ENDPOINTS.REQUESTS}?${query}` : PUBLIC_ENDPOINTS.REQUESTS)
}

/** Fetch one request belonging to the logged-in customer, including review history. */
export async function getMyRequest(id) {
  const result = await apiRequest(endpoint(PUBLIC_ENDPOINTS.REQUEST_BY_ID, { id }))
  return result.row
}

/** Cancel a PENDING request owned by the logged-in customer using its latest `version`. */
export function cancelMyRequest(id, version) {
  return apiRequest(endpoint(PUBLIC_ENDPOINTS.REQUEST_CANCEL, { id }), {
    method: 'POST',
    body: { version },
  })
}

/** Update price, stock, size, material, title, description, images, or visibility of an approved SELL / SECOND_HAND listing. */
export function updateMyRequestListing(id, body) {
  return apiRequest(endpoint(PUBLIC_ENDPOINTS.REQUEST_LISTING, { id }), {
    method: 'PUT',
    body,
  })
}
