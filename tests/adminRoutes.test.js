import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { ADMIN_ENDPOINTS, PUBLIC_ENDPOINTS, endpoint } from '../src/admin/shared/apiEndpoints.js'

test('every frontend endpoint reference names an existing API route', () => {
  const root = new URL('../src/', import.meta.url)
  const dictionaries = { ADMIN_ENDPOINTS, PUBLIC_ENDPOINTS }
  for (const file of fs.readdirSync(root, { recursive: true }).filter(file => /\.jsx?$/.test(file))) {
    const source = fs.readFileSync(new URL(file.replaceAll('\\', '/'), root), 'utf8')
    for (const [, dictionary, key] of source.matchAll(/\b(ADMIN_ENDPOINTS|PUBLIC_ENDPOINTS)\.([A-Z][A-Z_0-9]*)/g)) {
      assert.equal(typeof dictionaries[dictionary][key], 'string', `${file}: unknown ${dictionary}.${key}`)
    }
  }
})

test('KYC, user status and role review links use the registered id parameter', () => {
  assert.equal(ADMIN_ENDPOINTS.USER_ROLE_REQUESTS, '/users/role-requests')
  assert.equal(endpoint(ADMIN_ENDPOINTS.USERS_BY_ID_STATUS, { id: 7 }), '/users/7/status')
  assert.equal(endpoint(ADMIN_ENDPOINTS.USER_ROLE_REQUEST_REVIEW, { id: 7 }), '/users/7/role-review')
  assert.equal(endpoint(ADMIN_ENDPOINTS.VENDOR_KYC_REVIEW, { id: 7 }), '/vendors/7/kyc-review')
})
