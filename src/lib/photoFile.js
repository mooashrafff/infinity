// Cloudflare runs this for /photos/... (functions/photos): the photos uploaded in the admin, from our own address.
// Supabase marks every file with "X-Robots-Tag: none", so Google Images never shows a photo that is opened from there.
export async function photoFile({ request, env, params, waitUntil }) {
  const path = [params.path ?? []].flat().join('/')
  if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405 })
  if (path.includes('..') || !/\.(webp|jpe?g|png|avif)$/i.test(path)) return new Response('Not found', { status: 404 })

  const { origin, pathname } = new URL(request.url)
  const kept = new Request(origin + pathname) // without ?anything, one copy per photo
  const answer = (res) => (request.method === 'HEAD' ? new Response(null, res) : res)
  const copy = await caches.default.match(kept)
  if (copy) return answer(copy)

  const file = await fetch(`${env.VITE_SUPABASE_URL}/storage/v1/object/public/trips/${path.split('/').map((p) => encodeURIComponent(decodeURIComponent(p))).join('/')}`)
  const type = file.headers.get('content-type') ?? ''
  if (!file.ok || !type.startsWith('image/') || type.includes('svg')) return new Response('Not found', { status: file.status >= 500 ? 502 : 404, headers: { 'Cache-Control': 'no-store' } })
  // every upload gets a new name, so a photo never changes and can be kept for a year
  const res = new Response(file.body, { headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } })
  if (request.method === 'GET') waitUntil(caches.default.put(kept, res.clone()))
  return answer(res)
}
