// Public website forms → backend. Each resolves to { message, reference } or throws ApiError
// (err.message is the server's readable reason, e.g. "Applications are closed").
// Submissions appear in Admin → Website / Inbox.
import { apiRequest, endpoint, PUBLIC_ENDPOINTS } from './client'

const trim = (v) => (typeof v === 'string' ? v.trim() : v)

/** Enquire page form → POST /api/enquiries (Admin → Enquiries). */
export function submitEnquiry(values) {
  return apiRequest(PUBLIC_ENDPOINTS.ENQUIRIES, {
    method: 'POST',
    body: {
      name: trim(values.name),
      email: trim(values.email),
      phone: trim(values.phone),
      role: values.role,
      topic: values.topic,
      message: trim(values.message),
      consent: values.consent === true,
    },
  })
}

/** Feedback tab (every page) → POST /api/feedback (Admin → Feedback). */
export function submitFeedback(values) {
  return apiRequest(PUBLIC_ENDPOINTS.FEEDBACK, {
    method: 'POST',
    body: {
      name: trim(values.name),
      email: trim(values.email),
      role: values.role,
      rating: values.rating || 0,
      message: trim(values.message),
      page: values.page || '',
      consent: values.consent === true,
    },
  })
}

/**
 * Apply form on an opportunity → POST /api/opportunities/:slug/applications (multipart).
 * `sample` is an optional File (work sample); it is stored privately for admins.
 */
export function submitApplication(slug, values, sample) {
  const form = new FormData()
  form.append('name', trim(values.name))
  form.append('email', trim(values.email))
  form.append('phone', trim(values.phone || ''))
  form.append('city', trim(values.city))
  form.append('discipline', values.discipline)
  form.append('portfolio', trim(values.portfolio))
  form.append('note', trim(values.note))
  form.append('consent', values.consent ? 'true' : 'false')
  if (sample) form.append('sample', sample)
  return apiRequest(endpoint(PUBLIC_ENDPOINTS.OPPORTUNITIES_BY_SLUG_APPLICATIONS, { slug }), { method: 'POST', body: form, timeout: 60000 })
}

/**
 * Submit-an-opportunity form → POST /api/opportunity-submissions (multipart; optional `cover` image).
 * Goes to Admin → Opportunity Submissions for review before it is published.
 */
export function submitOpportunity(values, cover) {
  const form = new FormData()
  const fields = ['type', 'title', 'description', 'organiser', 'eligibility', 'mode', 'deadline', 'reward', 'dates', 'applyVia', 'applyLink', 'contact', 'email', 'phone', 'website', 'location']
  for (const field of fields) form.append(field, trim(values[field] ?? ''))
  form.append('disciplines', JSON.stringify(values.disciplines ?? []))
  form.append('consent', values.consent ? 'true' : 'false')
  if (cover) form.append('cover', cover)
  return apiRequest(PUBLIC_ENDPOINTS.OPPORTUNITY_SUBMISSIONS, { method: 'POST', body: form, timeout: 60000 })
}
