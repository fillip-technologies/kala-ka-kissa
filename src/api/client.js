// Single HTTP helper for the public website. Every backend call goes through here.
// - Same-origin `/api` (Vite proxies it to the backend in development).
// - Cookies are sent (`kkk_user` login cookie is HTTP-only).
// - Errors are thrown as ApiError with the server's message, status and field errors.
import { PUBLIC_ENDPOINTS, endpoint, publicApiUrl, resolveAssetUrls } from '../admin/shared/apiEndpoints.js'

export { PUBLIC_ENDPOINTS, endpoint }

export class ApiError extends Error {
  constructor(message, status = 0, errors = undefined) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

/**
 * @param {string} path      endpoint path, e.g. PUBLIC_ENDPOINTS.PAINTINGS or endpoint(PUBLIC_ENDPOINTS.ORDERS_BY_ID, { id })
 * @param {object} [options] { method, body (object | FormData), headers, timeout (ms) }
 */
export async function apiRequest(path, { method = 'GET', body, headers = {}, timeout = 15000 } = {}) {
  const init = { method, credentials: 'include', headers: { ...headers } }
  if (body instanceof FormData) {
    init.body = body // browser sets the multipart boundary
  } else if (body !== undefined) {
    init.headers['Content-Type'] = 'application/json'
    init.body = JSON.stringify(body)
  }
  if (timeout) init.signal = AbortSignal.timeout(timeout)

  let response
  try {
    response = await fetch(publicApiUrl(path), init)
  } catch (error) {
    const timedOut = error?.name === 'TimeoutError' || error?.name === 'AbortError'
    throw new ApiError(timedOut ? 'The server took too long to respond. Please try again.' : 'Cannot reach the server. Please check your connection and try again.')
  }

  let data = null
  try {
    data = await response.json()
  } catch {
    /* empty or non-JSON body */
  }
  if (!response.ok) {
    const fallback = response.status === 429 ? 'Too many attempts. Please wait a few minutes and try again.' : 'Something went wrong. Please try again.'
    throw new ApiError(data?.message || fallback, response.status, data?.errors)
  }
  return resolveAssetUrls(data ?? {})
}
