// node supabase/functions/admin-push/test.mjs : a pretend Supabase and a pretend phone. Nothing leaves this computer
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createDecipheriv, createECDH, hkdfSync, webcrypto } from 'node:crypto'

const { handler } = await import('data:text/javascript,' + encodeURIComponent(readFileSync(new URL('index.ts', import.meta.url), 'utf8')))
process.env.SUPABASE_URL = 'http://db.test'; process.env.SUPABASE_SERVICE_ROLE_KEY = 'service'
const phone = createECDH('prime256v1'); phone.generateKeys()
const auth = webcrypto.getRandomValues(Buffer.alloc(16))
const row = { id: true, hook: 'hook-1', public_key: null, private_key: null }
const device = (endpoint) => ({ endpoint, p256dh: phone.getPublicKey('base64url'), auth: auth.toString('base64url'), user_id: 'u1' })
let devices = [device('https://push.test/ok'), device('https://push.test/gone')]
const pushed = []
const json = (x, status = 200) => new Response(JSON.stringify(x), { status })
globalThis.fetch = async (url, init = {}) => {
  url = decodeURIComponent(url)
  if (url.startsWith('https://push.test')) { pushed.push({ url, ...init }); return new Response('', { status: url.endsWith('gone') ? 410 : 201 }) }
  if (url.includes('/auth/v1/user')) return init.headers.Authorization === 'Bearer admin' ? json({ id: 'u1' }) : init.headers.Authorization === 'Bearer guest' ? json({ id: 'u2' }) : json({}, 401)
  if (url.includes('/admins?')) return json(url.includes('eq.u1') ? [{ user_id: 'u1' }] : [])
  if (url.includes('/admin_push_key')) { if (init.method === 'PATCH' && !row.public_key) Object.assign(row, JSON.parse(init.body)); return init.method === 'PATCH' ? new Response(null, { status: 204 }) : json([row]) }
  const at = url.match(/endpoint=eq\.(.*)$/)?.[1]
  if (init.method === 'DELETE') { devices = devices.filter((d) => d.endpoint !== at); return new Response(null, { status: 204 }) }
  return json(at ? devices.filter((d) => d.endpoint === at) : devices)
}
const call = async (body, headers) => { const r = await handler(new Request('http://x/', { method: 'POST', body: JSON.stringify(body), headers })); return [r.status, await r.json()] }

// the phone's side, with other code (node:crypto) than the function uses
function read(body) {
  const b = Buffer.from(body), salt = b.subarray(0, 16), own = b.subarray(21, 21 + b[20]), sealed = b.subarray(21 + b[20])
  const secret = Buffer.from(hkdfSync('sha256', phone.computeSecret(own), auth, Buffer.concat([Buffer.from('WebPush: info\0'), phone.getPublicKey(), own]), 32))
  const key = (info, n) => Buffer.from(hkdfSync('sha256', secret, salt, info, n))
  const d = createDecipheriv('aes-128-gcm', key('Content-Encoding: aes128gcm\0', 16), key('Content-Encoding: nonce\0', 12))
  d.setAuthTag(sealed.subarray(-16))
  const text = Buffer.concat([d.update(sealed.subarray(0, -16)), d.final()])
  assert.equal(text.at(-1), 2)
  return JSON.parse(text.subarray(0, -1))
}

assert.equal((await call({ action: 'key' }, {}))[0], 401)
assert.equal((await call({ action: 'key' }, { Authorization: 'Bearer guest' }))[0], 401)
assert.equal((await call({ title: 'x' }, { 'x-hook': 'wrong' }))[0], 401)
const [, { key }] = await call({ action: 'key' }, { Authorization: 'Bearer admin' })
assert.equal(Buffer.from(key, 'base64url').length, 65)
assert.equal((await call({ action: 'key' }, { Authorization: 'Bearer admin' }))[1].key, key) // stays the same

const message = { title: 'New booking: Siwa', body: 'نورا, 2 travellers', tag: 'r1', count: 3 }
assert.deepEqual(await call(message, { 'x-hook': 'hook-1' }), [200, { sent: 1, devices: 2 }])
assert.deepEqual(read(pushed[0].body), message)
assert.equal(devices.length, 1) // the phone without the app is forgotten
const [, t, k] = pushed[0].headers.Authorization.match(/^vapid t=(.+), k=(.+)$/)
assert.equal(k, key)
const [h, c, s] = t.split('.')
assert.equal(JSON.parse(Buffer.from(c, 'base64url')).aud, 'https://push.test')
const pub = await webcrypto.subtle.importKey('raw', Buffer.from(key, 'base64url'), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify'])
assert.ok(await webcrypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pub, Buffer.from(s, 'base64url'), Buffer.from(`${h}.${c}`)))
assert.equal((await call({ action: 'test', endpoint: 'https://push.test/ok' }, { Authorization: 'Bearer admin' }))[1].sent, 1)
assert.equal(read(pushed.at(-1).body).title, 'Notifications are on')
console.log('admin-push: all checks passed')
