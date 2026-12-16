import test from 'node:test';
import assert from 'node:assert/strict';
import { PUBLIC_ENDPOINTS, endpoint, APP_CONFIG, apiPaths } from '../src/admin/shared/apiEndpoints.js';
import { post } from '../src/services/api.js';
test('frontend request paths derive from its central API contract', () => {
  assert.equal(endpoint(PUBLIC_ENDPOINTS.ORDERS_BY_ID, { id: 7 }), '/orders/7');
  assert.equal(apiPaths.public, APP_CONFIG.apiPrefix);
});

test('a changed shared login constant is used by the real public request helper', async () => {
  const originalPath = PUBLIC_ENDPOINTS.AUTH_LOGIN;
  const originalFetch = globalThis.fetch;
  try {
    PUBLIC_ENDPOINTS.AUTH_LOGIN = '/auth/company-signin';
    let requested;
    globalThis.fetch = async url => { requested = url; return Response.json({ ok: true }); };
    await post(PUBLIC_ENDPOINTS.AUTH_LOGIN, { email: 'fixture@example.test' });
    assert.equal(requested, apiPaths.public + '/auth/company-signin');
  } finally {
    PUBLIC_ENDPOINTS.AUTH_LOGIN = originalPath;
    globalThis.fetch = originalFetch;
  }
});
