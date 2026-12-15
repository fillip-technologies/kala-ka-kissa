import { apiRequest, PUBLIC_ENDPOINTS } from './client'
import { toRelativeUploadPath } from './requests'

export function getRoleRequest() {
  return apiRequest(PUBLIC_ENDPOINTS.AUTH_ROLE_REQUEST)
}

export async function uploadKycImage(field, file) {
  const form = new FormData()
  form.append(field, file)
  const result = await apiRequest(PUBLIC_ENDPOINTS.AUTH_KYC_IMAGES, {
    method: 'POST',
    body: form,
    timeout: 60000,
  })
  return toRelativeUploadPath(result[field] || '')
}

export function requestRoleSwitch(payload) {
  return apiRequest(PUBLIC_ENDPOINTS.AUTH_ROLE_REQUEST, {
    method: 'POST',
    body: payload,
  })
}

export async function uploadCreatorImage(file) {
  const form = new FormData()
  form.append('images', file)
  const result = await apiRequest(PUBLIC_ENDPOINTS.CREATOR_IMAGES, {
    method: 'POST',
    body: form,
    timeout: 60000,
  })
  const images = Array.isArray(result.images) ? result.images : []
  return toRelativeUploadPath(images[0] || '')
}

export function listCreatorSubmissions() {
  return apiRequest(PUBLIC_ENDPOINTS.CREATOR_SUBMISSIONS)
}

export function submitCreatorContent(kind, payload) {
  return apiRequest(PUBLIC_ENDPOINTS.CREATOR_SUBMISSIONS, {
    method: 'POST',
    body: { kind, payload },
    timeout: 30000,
  })
}
