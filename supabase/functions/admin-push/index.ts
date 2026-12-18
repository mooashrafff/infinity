// Phone notifications for the admin app. Supabase Edge Function, name: admin-push. "Verify JWT" can stay on: callers pass that lock
// with the public key of the site, and prove who they are with x-hook (the database) or x-admin-token (a signed-in admin).
// Plain JavaScript without packages, so it can be pasted into the Supabase dashboard. No keys to fill in: it makes its own on first use
// and keeps them in public.admin_push_key, which only this function can read (supabase/migrations/20261218000000_admin_push.sql).
const env = (name) => globalThis.Deno?.env.get(name) ?? globalThis.process?.env[name]
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-admin-token', 'Access-Control-Allow-Methods': 'POST' }
const reply = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

const bytes = (b64) => Uint8Array.from(atob(b64.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
const b64 = (data) => btoa(String.fromCharCode(...new Uint8Array(data))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const utf8 = (s) => new TextEncoder().encode(s)
const join = (...parts) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0))
  let at = 0
  for (const p of parts) { out.set(p, at); at += p.length }
  return out
}

// Supabase gives every function its own key. Projects without the old kind have a list of new ones, which go in the apikey header only
const serviceKey = () => env('SUPABASE_SERVICE_ROLE_KEY') || Object.values(JSON.parse(env('SUPABASE_SECRET_KEYS') ?? '{}'))[0]

async function rest(path, init = {}) {
  const key = serviceKey()
  const res = await fetch(`${env('SUPABASE_URL')}/rest/v1/${path}`, { ...init, headers: { apikey: key, ...(key.startsWith('ey') && { Authorization: `Bearer ${key}` }), 'Content-Type': 'application/json', ...init.headers } })
  if (!res.ok) throw new Error(`database ${res.status}`)
  const text = await res.text()
  return text ? JSON.parse(text) : null
}

async function keys() {
  let [row] = await rest('admin_push_key?select=*')
  if (!row) throw new Error('run the admin_push migration first')
  if (!row.public_key) {
    const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])
    const made = { public_key: b64(await crypto.subtle.exportKey('raw', pair.publicKey)), private_key: await crypto.subtle.exportKey('jwk', pair.privateKey) }
    // only if it is still empty, so two phones at the same moment end up with the same key
    await rest('admin_push_key?public_key=is.null', { method: 'PATCH', body: JSON.stringify(made) });
    [row] = await rest('admin_push_key?select=*')
  }
  return row
}

// RFC 8291: only the phone can read the message, not Apple or Google who deliver it
async function encrypt(device, text) {
  const phone = bytes(device.p256dh)
  const pair = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits'])
  const own = new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey))
  const phoneKey = await crypto.subtle.importKey('raw', phone, { name: 'ECDH', namedCurve: 'P-256' }, false, [])
  const shared = await crypto.subtle.deriveBits({ name: 'ECDH', public: phoneKey }, pair.privateKey, 256)
  const hkdf = async (salt, secret, info, size) => new Uint8Array(await crypto.subtle.deriveBits(
    { name: 'HKDF', hash: 'SHA-256', salt, info }, await crypto.subtle.importKey('raw', secret, 'HKDF', false, ['deriveBits']), size * 8))
  const secret = await hkdf(bytes(device.auth), shared, join(utf8('WebPush: info\0'), phone, own), 32)
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const aes = await crypto.subtle.importKey('raw', await hkdf(salt, secret, utf8('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt'])
  const iv = await hkdf(salt, secret, utf8('Content-Encoding: nonce\0'), 12)
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aes, join(utf8(text), new Uint8Array([2]))))
  return join(salt, new Uint8Array([0, 0, 16, 0, own.length]), own, sealed)
}

async function send(devices, message) {
  const key = await keys()
  const signer = await crypto.subtle.importKey('jwk', key.private_key, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign'])
  const results = await Promise.all(devices.map(async (device) => {
    try {
      const claims = { aud: new URL(device.endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'https://www.infinityvibes.net' }
      const head = `${b64(utf8(JSON.stringify({ typ: 'JWT', alg: 'ES256' })))}.${b64(utf8(JSON.stringify(claims)))}`
      const signature = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, signer, utf8(head))
      const res = await fetch(device.endpoint, {
        method: 'POST', body: await encrypt(device, JSON.stringify(message)), signal: AbortSignal.timeout(8000),
        headers: { Authorization: `vapid t=${head}.${b64(signature)}, k=${key.public_key}`, 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '86400', Urgency: 'high' },
      })
      // the app was deleted from that phone
      if (res.status === 404 || res.status === 410) await rest(`admin_devices?endpoint=eq.${encodeURIComponent(device.endpoint)}`, { method: 'DELETE' })
      if (!res.ok) console.error('push refused', res.status, (await res.text()).slice(0, 200))
      return res.ok
    } catch (e) {
      console.error('push failed', String(e))
      return false
    }
  }))
  return { sent: results.filter(Boolean).length, devices: devices.length }
}

// the signed-in user, only if they are an admin
async function adminId(req) {
  const res = await fetch(`${env('SUPABASE_URL')}/auth/v1/user`, { headers: { apikey: serviceKey(), Authorization: `Bearer ${req.headers.get('x-admin-token') ?? ''}` } })
  if (!res.ok) return null
  const { id } = await res.json()
  return id && (await rest(`admins?select=user_id&user_id=eq.${encodeURIComponent(id)}`)).length ? id : null
}

export async function handler(req) {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const body = await req.json()
    // from the database, for every new reservation
    const hook = req.headers.get('x-hook')
    if (hook) {
      if (hook !== (await keys()).hook) return reply({ error: 'not allowed' }, 401)
      return reply(await send(await rest('admin_devices?select=*'), { title: body.title, body: body.body, tag: body.tag, count: body.count }))
    }
    // from the admin app
    const id = await adminId(req)
    if (!id) return reply({ error: 'not allowed' }, 401)
    if (body.action === 'key') return reply({ key: (await keys()).public_key })
    if (body.action === 'test') {
      const device = await rest(`admin_devices?select=*&user_id=eq.${id}&endpoint=eq.${encodeURIComponent(body.endpoint)}`)
      return reply(await send(device, { title: 'Notifications are on', body: 'Every new reservation will show up here.', tag: 'test' }))
    }
    return reply({ error: 'unknown action' }, 400)
  } catch (e) {
    console.error(String(e))
    return reply({ error: 'something went wrong' }, 500)
  }
}

globalThis.Deno?.serve(handler)
