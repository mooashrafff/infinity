// node src/lib/translate.test.mjs : the automatic Arabic, with a pretend AI and database
import assert from 'node:assert/strict'
import { looksRight, readAnswer, translate } from './translate.js'

let editor = true
globalThis.fetch = async (url, init) => { assert.equal(url, 'https://db/rest/v1/rpc/is_editor'); assert.equal(init.headers.Authorization, 'Bearer me'); return Response.json(editor) }
console.error = () => {}
const ask = async (texts, ai, token = 'Bearer me') => {
  const env = { VITE_SUPABASE_URL: 'https://db', VITE_SUPABASE_ANON_KEY: 'k', AI: ai && { run: ai } }
  const res = await translate({ env, request: new Request('https://x/api/arabic', { method: 'POST', headers: token ? { Authorization: token } : {}, body: JSON.stringify({ texts }) }) })
  return [res.status, await res.json()]
}
const good = async () => ({ response: '```json\n{"1":"الأقصر","2":"ليلتان 2 في أسوان"}\n```' })

assert.deepEqual(await ask(['Luxor', '2 nights in Aswan'], good), [200, { texts: { Luxor: 'الأقصر', '2 nights in Aswan': 'ليلتان 2 في أسوان' } }])
assert.equal((await ask(['Luxor'], good, ''))[0], 401)
assert.equal((await ask(['Luxor'], null))[0], 503)
editor = false; assert.equal((await ask(['Luxor'], good))[0], 403); editor = true
for (const bad of [[], 'Luxor', [''], [5], Array(13).fill('a'), ['a'.repeat(6001)]]) assert.equal((await ask(bad, good))[0], 400)
// the first model fails or misses one: the second does only what is left
let calls = []
const half = async (model, { messages }) => { calls.push(Object.values(JSON.parse(messages[1].content))); return calls.length === 1 ? { choices: [{ message: { content: '{"1":"الأقصر","2":"Aswan"}' } }] } : { response: { 1: 'أسوان' } } }
assert.deepEqual(await ask(['Luxor', 'Aswan'], half), [200, { texts: { Luxor: 'الأقصر', Aswan: 'أسوان' } }])
assert.deepEqual(calls, [['Luxor', 'Aswan'], ['Aswan']])
assert.equal((await ask(['Luxor'], async () => { throw new Error('limit') }))[0], 503)
assert.deepEqual(await ask(['Luxor'], async () => ({ response: 'sorry' })), [200, { texts: {} }])
assert.deepEqual(readAnswer(undefined), {})
assert.ok(looksRight('2 Nights in Luxor', 'ليلتان في الأقصر') && looksRight('300+ guests', '٣٠٠+ ضيف') && !looksRight('300+ guests', '200+ ضيف') && !looksRight('From {price}', 'من السعر') && !looksRight('Hi', 'Hi'))
console.log('translate: ok')
