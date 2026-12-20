import { ar, seo } from '../data/ar'
import { defaults } from '../data/content'
import { arabic, norm } from '../lib/lang'
import { limit } from '../lib/translate'
import { db, q } from './db'
import { groups, hasWords, tripTexts } from './sections'

// every text a visitor can read in a section, without links, photos and phone numbers
const textsIn = (fields, value) => fields.flatMap((f) => {
  const v = value?.[f.name]
  if (!v) return []
  if (f.type === 'list') return v.flatMap((x) => textsIn(f.fields, x))
  if (f.type === 'lines') return v
  return f.type === 'text' || f.type === 'area' || f.name === 'topic' ? [v] : []
})

// -> [{ name, texts }], every text once
function collect(rows, trips) {
  const seen = new Set()
  const pick = (list) => list.map((t) => norm(String(t))).filter((t) => hasWords(t) && !seen.has(t) && seen.add(t))
  const out = trips.map((t) => ({
    name: `Trip: ${t.name}`,
    texts: pick(tripTexts(t)),
  }))
  for (const g of groups) for (const s of g.sections) out.push({ name: `${g.name}: ${s.label}`, texts: pick(textsIn(s.fields, { ...defaults[s.key], ...rows[s.key]?.value })) })
  out.push({ name: 'Google titles and descriptions', texts: pick(Object.keys(seo)) })
  out.push({ name: 'Buttons, forms and small texts', texts: pick(Object.keys(ar)) })
  return out.filter((g) => g.texts.length)
}

// -> the saved row of the Arabic texts, every text of the site, and the ones without Arabic
export async function loadTexts() {
  const [content, trips] = await Promise.all([
    q(db.from('page_content').select('key, value, updated_at')),
    q(db.from('trips').select('*, trip_options(label), packages(name, board)').order('sort')),
  ])
  const rows = Object.fromEntries(content.map((r) => [r.key, r]))
  const all = collect(rows, trips)
  return { row: rows.arabic, all, none: all.flatMap((g) => g.texts).filter((t) => !arabic(t, ar, rows.arabic?.value.texts)) }
}

// -> the saved row, or undefined when someone else saved after `row` was loaded
export async function saveTexts(row, texts) {
  const next = { key: 'arabic', value: { texts }, updated_at: new Date().toISOString() }
  return (await q(row
    ? db.from('page_content').update(next).eq('key', 'arabic').eq('updated_at', row.updated_at).select()
    : db.from('page_content').insert(next).select()))[0]
}

/* automatic translation: src/lib/translate.js does it, here it is asked for and saved */

async function ask(texts) {
  const { data: { session } } = await db.auth.getSession()
  const res = await fetch('/api/arabic', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.access_token}` }, body: JSON.stringify({ texts }) })
  const data = await res.json().catch(() => null)
  if (!res.ok || !data?.texts) throw new Error(data?.error ?? 'The translator did not answer.')
  return data.texts
}

// what is typed by hand always wins over the automatic Arabic
async function add(texts) {
  for (let i = 0; i < 3; i++) {
    const [row] = await q(db.from('page_content').select('value, updated_at').eq('key', 'arabic'))
    if (await saveTexts(row, { ...texts, ...row?.value.texts })) return
  }
  throw new Error('The Arabic could not be saved.')
}

function portions(texts) {
  const out = [[]]
  for (const t of texts.filter((t) => t.length <= limit.letters)) {
    if (out.at(-1).length === limit.texts || out.at(-1).join('').length + t.length > limit.letters) out.push([])
    out.at(-1).push(t)
  }
  return out.filter((p) => p.length)
}

// Translates every text that has no Arabic -> how many. One at a time: asking again while it runs gives another round after it
let running, again
export function autoArabic() {
  again = true
  return (running ??= (async () => {
    let count = 0
    while (again) {
      again = false
      for (const p of portions((await loadTexts()).none)) {
        const texts = await ask(p)
        const n = Object.keys(texts).length
        if (n) await add(texts)
        count += n
      }
    }
    return count
  })().finally(() => { running = null }))
}
