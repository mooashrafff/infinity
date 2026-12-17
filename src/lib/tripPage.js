// Cloudflare runs this for every trip link (functions/trips and functions/ar/trips): the page was built when the site was last
// published, so its title, photo, price and dates are filled in again from the database. A trip added later works straight away.
import { ar } from '../data/ar.js'
import { pageHtml, seatMap, tripHead, tripQuery } from './head.js'
import { arabic } from './lang.js'

export const tripPage = (lang) => async ({ request, env, params }) => {
  const built = await env.ASSETS.fetch(request) // the built page, or 404.html (the empty page) for a trip it doesn't know
  const database = env.VITE_SUPABASE_URL
  const key = env.VITE_SUPABASE_ANON_KEY
  if (request.method !== 'GET' || !database || !key || ![200, 404].includes(built.status)) return built

  const get = async (path) => {
    const res = await fetch(`${database}/rest/v1/${path}`, { headers: { apikey: key }, signal: AbortSignal.timeout(4000) })
    if (!res.ok) throw new Error(`database: ${res.status}`)
    return res.json()
  }
  try {
    const [[trip], seats, added] = await Promise.all([
      get(`${tripQuery}&slug=eq.${encodeURIComponent(params.slug)}`),
      get('rpc/seats_left').catch(() => []),
      lang === 'ar' ? get('page_content?select=value&key=eq.arabic').catch(() => []) : [],
    ])
    if (!trip) return built.status === 404 ? built : env.ASSETS.fetch(new URL('/no-such-trip', request.url)) // hidden since it was built
    const t = (text, values) => {
      let out = (lang === 'ar' && arabic(text, ar, added[0]?.value.texts)) || text
      for (const k in values) out = out.replaceAll(`{${k}}`, values[k])
      return out
    }
    const headers = new Headers(built.headers)
    for (const h of ['etag', 'content-length', 'last-modified']) headers.delete(h) // they describe the built file
    return new Response(pageHtml(await built.text(), { lang, ...tripHead({ trip, seats: seatMap(seats), t, database, lang }) }), { status: 200, headers })
  } catch (error) {
    console.error(error)
    return env.ASSETS.fetch(request) // the database is slow or down: the built page still works
  }
}
