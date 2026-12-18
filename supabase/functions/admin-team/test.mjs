// node supabase/functions/admin-team/test.mjs : a pretend Supabase and a pretend Google script. Nothing leaves this computer
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const { handler } = await import('data:text/javascript,' + encodeURIComponent(readFileSync(new URL('index.ts', import.meta.url), 'utf8')))
process.env.SUPABASE_URL = 'http://db.test'; process.env.SUPABASE_SERVICE_ROLE_KEY = 'service'
console.error = () => {}
const people = { owner: 'u1', editor: 'u2' }
const admins = [{ user_id: 'u1', email: 'owner@x.test', role: 'owner' }, { user_id: 'u2', email: 'editor@x.test', role: 'editor' }]
const logins = { 'owner@x.test': 'u1', 'editor@x.test': 'u2', 'old@x.test': 'u3' }
const passwords = {}, sent = []
let invites = [], script = true
const json = (x, status = 200) => new Response(x === null ? '' : JSON.stringify(x), { status })
globalThis.fetch = async (url, init = {}) => {
  const body = init.body && JSON.parse(init.body), u = new URL(url)
  if (u.host === 'script.google.com') {
    if (!script) return json({ ok: false })
    const [status, m] = await post({ action: 'mail', code: body.invite })
    if (status === 200) sent.push(m)
    return json({ ok: status === 200 })
  }
  if (u.pathname === '/auth/v1/user') { const id = people[init.headers.Authorization.slice(7)]; return id ? json({ id }) : json({}, 401) }
  if (u.pathname === '/auth/v1/admin/users') {
    if (body.password === 'password') return json({ error_code: 'weak_password' }, 422)
    if (logins[body.email]) return json({ error_code: 'email_exists' }, 422)
    passwords[logins[body.email] = `new-${body.email}`] = body.password
    return json({ id: logins[body.email] })
  }
  if (u.pathname.startsWith('/auth/v1/admin/users/')) { const id = u.pathname.split('/').at(-1); passwords[id] = body.password; return json({ id }) }
  if (u.pathname.endsWith('/rpc/login_id')) return json(logins[body.p_email] ?? null)
  const match = (r) => [...u.searchParams].every(([k, v]) => k === 'select' || (v === 'not.is.null' ? r[k] != null : v.startsWith('gt.') ? r[k] > v.slice(3) : String(r[k]) === v.slice(3)))
  if (u.pathname.endsWith('/admins')) { if (init.method === 'POST') { admins.push(body); return json([body], 201) } return json(admins.filter(match)) }
  assert.ok(u.pathname.endsWith('/admin_invites'))
  if (init.method === 'POST') { const r = { id: crypto.randomUUID(), expires_at: new Date(Date.now() + 1e6).toISOString(), ...body }; invites.push(r); return json([r], 201) }
  const hit = invites.filter(match)
  if (init.method === 'PATCH') hit.forEach((r) => Object.assign(r, body))
  if (init.method === 'DELETE') invites = invites.filter((r) => !hit.includes(r))
  return json(hit)
}
async function post(body, who) {
  const r = await handler(new Request('http://x/', { method: 'POST', body: JSON.stringify(body), headers: who ? { 'x-admin-token': who } : {} }))
  return [r.status, await r.json()]
}
const invite = (email, role = 'viewer', who = 'owner') => post({ action: 'invite', email, role }, who)
const token = (r) => r[1].link.split('#invite=')[1]

// only the main admin invites
for (const who of [null, 'stranger', 'editor']) assert.equal((await invite('a@x.test', 'viewer', who))[0], 401)
for (const bad of ['', 'a', 'a@b', 'a@x.test,b@x.test', 'a b@x.test']) assert.equal((await invite(bad))[0], 400)
for (const role of ['owner', undefined]) assert.equal((await post({ action: 'invite', email: 'a@x.test', role }, 'owner'))[0], 400)
assert.match((await invite('Editor@x.test'))[1].error, /already on the team/)
assert.equal(invites.length, 0)

// the email goes to the invited person, and the code for it is useless afterwards
const first = await invite(' New@X.test ', 'editor')
assert.equal(first[1].mailed, true)
assert.equal(sent[0].to, 'new@x.test')
assert.ok(sent[0].html.includes(first[1].link) && sent[0].text.includes(first[1].link))
assert.equal(invites[0].mail_token, null)
assert.ok(!JSON.stringify(invites).includes(token(first)))
for (const code of [undefined, 'x', crypto.randomUUID()]) assert.equal((await post({ action: 'mail', code }))[0], 401)

// inviting again: only the newest link works. Without email the link is still there to copy
script = false
const second = await invite('new@x.test', 'viewer')
assert.equal(second[1].mailed, false)
assert.equal(invites[0].mail_token, null)
script = true
assert.equal((await post({ action: 'open', token: token(first) }))[0], 400)
assert.deepEqual((await post({ action: 'open', token: token(second) }))[1], { email: 'new@x.test', role: 'viewer' })
for (const t of [undefined, '', 'x']) assert.equal((await post({ action: 'open', token: t }))[0], 400)

// a bad password keeps the invitation, a good one uses it up
const accept = (r, password) => post({ action: 'accept', token: token(r), password })
assert.equal((await accept(second, 'short'))[0], 400)
assert.match((await accept(second, 'password'))[1].error, /too easy/)
const both = await Promise.all([accept(second, 'a good one 1'), accept(second, 'a good one 1')])
assert.deepEqual(both.map((r) => r[0]).sort(), [200, 400])
assert.deepEqual(admins.at(-1), { user_id: 'new-new@x.test', email: 'new@x.test', role: 'viewer' })
assert.equal(admins.length, 3)
assert.equal((await accept(second, 'a good one 1'))[0], 400)

// someone who was on the team before gets in with a new password
assert.equal((await accept(await invite('old@x.test'), 'a good one 2'))[0], 200)
assert.equal(passwords.u3, 'a good one 2')

// too late
const late = await invite('late@x.test')
invites.at(-1).expires_at = new Date(Date.now() - 1000).toISOString()
assert.equal((await accept(late, 'a good one 3'))[0], 400)
console.log('admin-team: ok')
