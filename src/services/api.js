import { publicApiUrl } from '../admin/shared/apiEndpoints.js';
import { resolveAssetUrls } from '../admin/shared/apiEndpoints.js';

// One central API URL; include session cookies for same-origin and separate API hosts.
export async function api(url, options = {}) {
  const response = await fetch(publicApiUrl(url), {
    credentials: 'include',
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...options.headers,
    },
  });




  let data;
  try { data = await response.json(); }
  catch { throw new Error('The backend did not return JSON. Check the API server.'); }
  if (!response.ok) throw new Error(data.message || 'Request failed');
  return resolveAssetUrls(data);
}
export const post = (url, data = {}) => api(url, { method: 'POST', body: JSON.stringify(data) });
// File forms must let the browser set the multipart Content-Type boundary.
export const postForm = (url, data) => api(url, { method: 'POST', body: data });
