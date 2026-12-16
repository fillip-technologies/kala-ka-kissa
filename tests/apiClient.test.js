import test, { mock, afterEach } from 'node:test';
import assert from 'node:assert/strict';
mock.module(new URL('../src/admin/shared/apiEndpoints.js', import.meta.url), { exports: {
  publicApiUrl: path => 'https://backend.example.test/api' + path,
  resolveAssetUrls: data => data,
} });
const { api, post, postForm } = await import('../src/services/api.js');
const nativeFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = nativeFetch; });
test('public client uses shared address, cookies, query and idempotency header', async () => {
  const fetchMock = mock.fn(async () => Response.json({ ok: true })); globalThis.fetch = fetchMock;
  await api('/orders?page=2', { headers: { 'Idempotency-Key': 'fixture' } });
  const [url, options] = fetchMock.mock.calls[0].arguments;
  assert.equal(url, 'https://backend.example.test/api/orders?page=2'); assert.equal(options.credentials, 'include');
  assert.equal(options.headers['Idempotency-Key'], 'fixture');
});
test('public JSON and multipart keep their payload and browser boundary', async () => {
  const fetchMock = mock.fn(async () => Response.json({ ok: true })); globalThis.fetch = fetchMock;
  await post('/auth/login', { email: 'fixture@example.test' });
  assert.equal(JSON.parse(fetchMock.mock.calls[0].arguments[1].body).email, 'fixture@example.test');
  const form = new FormData(); form.set('name', 'Fixture'); await postForm('/enquiries', form);
  assert.equal(fetchMock.mock.calls[1].arguments[1].body, form);
  assert.ok(!Object.hasOwn(fetchMock.mock.calls[1].arguments[1].headers, 'Content-Type'));
});
test('public client forwards validation, malformed proxy response and offline failures', async () => {
  globalThis.fetch = async () => Response.json({ message: 'Validation failed' }, { status: 422 });
  await assert.rejects(api('/orders'), /Validation failed/);
  globalThis.fetch = async () => new Response('<html>bad gateway</html>');
  await assert.rejects(api('/orders'), /JSON/);
  globalThis.fetch = async () => { throw new Error('Offline'); };
  await assert.rejects(api('/orders'), /Offline/);
});
