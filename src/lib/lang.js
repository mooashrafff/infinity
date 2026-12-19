// Arabic lives under /ar (same pages, same router with a basename), so both languages have their own links for Google and sharing.
// Every text goes through tr(): English is the key, src/data/ar.js holds the built-in Arabic and the admin's Arabic tab adds to it.
// Anything without a translation stays English.
export const isAr = typeof location !== 'undefined' && /^\/ar(\/|$)/.test(location.pathname)
export const base = isAr ? '/ar' : ''
export const locale = isAr ? 'ar-EG-u-nu-latn' : 'en-GB'

// for plain <a href>; the router adds the basename to its own links
export const path = (href) => (href.startsWith('/') ? base + href : href)

export const norm = (s) => s.trim().replace(/\s+/g, ' ')

let builtIn = {}
let added = {} // from the admin, wins over the built-in text
export const setBuiltIn = (texts) => { builtIn = texts }
export const setAdded = (texts) => { added = texts }

const days = (n) => (n === 1 ? 'يوم واحد' : n === 2 ? 'يومان' : n <= 10 ? `${n} أيام` : `${n} يومًا`)
const nights = (n) => (n === 1 ? 'ليلة واحدة' : n === 2 ? 'ليلتان' : n <= 10 ? `${n} ليالٍ` : `${n} ليلة`)

// texts with numbers in them, so "5 Days / 4 Nights" needs no translating by hand
export function arabic(text, texts = {}, more = {}) {
  const key = norm(text)
  const found = more[key] || texts[key]
  if (found) return found
  if (/^\d+ ?days?( ?[/&,-] ?\d+ ?nights?)?$/i.test(key)) {
    const [d, n] = key.match(/\d+/g).map(Number)
    return n ? `${days(d)} / ${nights(n)}` : days(d)
  }
  // 'Safari = 1,350 EGP': the name is translated, the price can change freely
  const priced = key.match(/^(.+?) ?[=:] ?([\d,]+) ?(?:EGP|LE)?$/i)
  const name = priced && (more[priced[1]] || texts[priced[1]])
  if (name) return `${name} = ${priced[2]} جنيه`
  const seats = key.match(/^Only (\d+) seat/)
  if (seats) return `الأماكن المتبقية في هذا الموعد: ${seats[1]}`
  return null
}

export function tr(text, values) {
  let out = (isAr && text && arabic(text, builtIn, added)) || text
  for (const k in values) out = out.replaceAll(`{${k}}`, values[k])
  return out
}

// translates every text inside a section's content
export const trAll = (v) => (typeof v === 'string' ? tr(v)
  : Array.isArray(v) ? v.map(trAll)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, trAll(x)])) : v)
