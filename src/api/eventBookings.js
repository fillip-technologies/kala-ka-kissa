import { apiRequest, endpoint, PUBLIC_ENDPOINTS } from './client'

export const bookEvent = (id, body, key) => apiRequest(endpoint(PUBLIC_ENDPOINTS.EVENT_BOOK, { id }), {
  method: 'POST', body, headers: { 'Idempotency-Key': key },
})
export const myEventBookings = (page = 1) => apiRequest(`${PUBLIC_ENDPOINTS.EVENT_BOOKINGS}?page=${page}`)
