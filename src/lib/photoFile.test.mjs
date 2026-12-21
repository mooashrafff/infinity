// node src/lib/photoFile.test.mjs : photos from our own address, with a pretend Supabase and Cloudflare cache
import assert from 'node:assert/strict'
import { photoFile } from './photoFile.js'

const store = new Map(), asked = []
let reply = () => new Response('photo', { headers: { 'Content-Type': 'image/webp', 'X-Robots-Tag': 'none', 'Set-Cookie': 'a=b', 'Cache-Control': 'private, no-cache' } })
globalThis.caches = { default: { match: async (r) => store.get(r.url)?.clone(), put: async (r, res) => { store.set(r.url, new Response(await res.arrayBuffer(), res)) } } }
globalThis.fetch = async (url) => { asked.push(url); return reply() }
const get = async (path, method = 'GET') => {
  const jobs = []
  const res = await photoFile({ request: new Request(`https://x/photos/${path}?v=1`, { method }), env: { VITE_SUPABASE_URL: 'https://db' }, params: { path: path.split('/') }, waitUntil: (p) => jobs.push(p) })
  const body = await res.text()
  await Promise.all(jobs)
  return [res, body]
}

let [res, body] = await get('site/a b.webp')
assert.deepEqual([res.status, body, res.headers.get('content-type')], [200, 'photo', 'image/webp'])
assert.equal(res.headers.get('x-robots-tag'), null)
assert.equal(res.headers.get('set-cookie'), null)
assert.match(res.headers.get('cache-control'), /public, max-age=31536000/)
assert.deepEqual(asked, ['https://db/storage/v1/object/public/trips/site/a%20b.webp'])
;[res, body] = await get('site/a b.webp')
assert.deepEqual([body, asked.length], ['photo', 1]) // the second time from the cache
;[res, body] = await get('site/a b.webp', 'HEAD')
assert.deepEqual([res.status, body], [200, ''])
for (const bad of ['secret.html', 'x', '..%2f..%2fother/a.webp']) assert.equal((await get(bad))[0].status, 404)
assert.equal((await get('a.webp', 'POST'))[0].status, 405)
assert.equal(asked.length, 1)
reply = () => new Response('{}', { status: 400 }); assert.equal((await get('gone.webp'))[0].status, 404)
reply = () => new Response('<svg/>', { headers: { 'Content-Type': 'image/svg+xml' } }); assert.equal((await get('b.png'))[0].status, 404)
reply = () => new Response('', { status: 503 }); [res] = await get('gone.webp'); assert.deepEqual([res.status, res.headers.get('cache-control')], [502, 'no-store'])
console.log('photoFile: ok')
