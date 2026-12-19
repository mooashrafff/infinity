// node src/data/ar.test.mjs : every built-in text and every tr('...') in the code has Arabic
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { ar } from './ar.js'
import { pages } from './seo.js'
import { legal } from './legal.js'
import { arabic, norm } from '../lib/lang.js'

const src = join(import.meta.dirname, '..')
const { defaults } = await import('data:text/javascript,' + encodeURIComponent(readFileSync(join(src, 'data/content.js'), 'utf8').replace(/import .*\n/, `const legal = ${JSON.stringify(legal)}\n`)))
const missing = new Set()
const check = (v) => {
  if (typeof v === 'string') { if (/[a-z]{2}/i.test(v) && !/^(https?:|\/)|@/.test(v) && !arabic(v, ar) && !/^Infinity( Vibes)?$/.test(v)) missing.add(v) }
  else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'scene' && check(x)) // scene: the name of a drawing
}
check(defaults); check(pages)
for (const dir of ['components', 'pages', 'lib', '.']) {
  for (const f of readdirSync(join(src, dir)).filter((f) => /\.jsx?$/.test(f) && f !== 'lang.js')) {
    const code = readFileSync(join(src, dir, f), 'utf8')
    for (const m of code.matchAll(/\btr\((?:[^'"()]*\? )?(['"])(.+?)\1(?: : (['"])(.+?)\3)?/g)) { check(m[2]); if (m[4]) check(m[4]) }
    // plain text left between tags
    for (const m of code.matchAll(/>([A-Z][a-z][^<>{}=]*)</g)) if (!/&&|=>/.test(m[1])) missing.add(`${f}: ${m[1]}`)
  }
}
for (const k of Object.keys(ar)) if (k !== norm(k)) missing.add(`key not trimmed: ${k}`)
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
if (!same([arabic('4 Days / 3 Nights'), arabic('1 Day'), arabic('12 days')], ['4 أيام / 3 ليالٍ', 'يوم واحد', '12 يومًا'])) missing.add('durations')
if (!same([arabic('Safari  = 1350 EGP', ar), arabic('Salt cave: 1,300', ar), arabic('Unknown thing = 5 EGP', ar)], ['السفاري = 1350 جنيه', 'كهف الملح = 1,300 جنيه', null])) missing.add('prices')
console.log(missing.size ? [...missing].join('\n') : `ok: ${Object.keys(ar).length} texts`)
process.exit(missing.size ? 1 : 0)
