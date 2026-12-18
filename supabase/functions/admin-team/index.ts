// Invitations to the admin. Supabase Edge Function, name: admin-team. "Verify JWT" can stay on: callers pass that lock with the public
// key of the site. Inviting needs x-admin-token of the main admin; opening and accepting need the secret link from the email.
// The email is sent by the team's own Google script (docs/contact-form.gs). It gets a one-time code and fetches the email here,
// so nobody else can make the script send anything. Tables: supabase/migrations/20261219000000_admin_team.sql
const MAIL_FORM = 'https://script.google.com/macros/s/AKfycbwLOvP8G3MVLM5pKzqihthGZaMafAv0oOcodGKPXilrs5bzkUeXPwW6YE0PpBznsn2U-A/exec'
const SITE = 'https://www.infinityvibes.net'

const env = (name) => globalThis.Deno?.env.get(name) ?? globalThis.process?.env[name]
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-admin-token', 'Access-Control-Allow-Methods': 'POST' }
const reply = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
const no = (error, status = 400) => reply({ error }, status)

// Supabase gives every function its own key. Projects without the old kind have a list of new ones, which go in the apikey header only
const serviceKey = () => env('SUPABASE_SERVICE_ROLE_KEY') || Object.values(JSON.parse(env('SUPABASE_SECRET_KEYS') ?? '{}'))[0]
async function call(path, method = 'GET', body = undefined) {
  const key = serviceKey()
  const res = await fetch(`${env('SUPABASE_URL')}${path}`, {
    method, body: body && JSON.stringify(body),
    headers: { apikey: key, ...(key.startsWith('ey') && { Authorization: `Bearer ${key}` }), 'Content-Type': 'application/json', Prefer: 'return=representation' },
  })
  const text = await res.text()
  return { ok: res.ok, status: res.status, data: text ? JSON.parse(text) : null }
}
async function rest(path, method, body) {
  const res = await call(`/rest/v1/${path}`, method, body)
  if (!res.ok) throw new Error(`database ${res.status} ${res.data?.message ?? ''}`)
  return res.data
}
const is = (v) => `eq.${encodeURIComponent(v)}`

const sha = async (text) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))), (b) => b.toString(16).padStart(2, '0')).join('')
const secret = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const link = (token) => `${SITE}/admin#invite=${token}`

async function isOwner(req) {
  const token = req.headers.get('x-admin-token')
  if (!token) return false
  const res = await fetch(`${env('SUPABASE_URL')}/auth/v1/user`, { headers: { apikey: serviceKey(), Authorization: `Bearer ${token}` } })
  if (!res.ok) return false
  const { id } = await res.json()
  return Boolean(id) && (await rest(`admins?select=user_id&role=eq.owner&user_id=${is(id)}`)).length > 0
}

async function invite({ email, role }) {
  email = String(email ?? '').trim().toLowerCase()
  if (!/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]+$/.test(email) || email.length > 254) return no('Please check the email address.')
  if (!['editor', 'viewer'].includes(role)) return no('Pick Can view or Can edit.')
  const [known] = await rest(`rpc/login_id`, 'POST', { p_email: email }).then((id) => (id ? rest(`admins?select=user_id&user_id=${is(id)}`) : []))
  if (known) return no('This person is already on the team.')

  const token = secret(), code = crypto.randomUUID()
  await rest(`admin_invites?email=${is(email)}`, 'DELETE') // a new invitation replaces the old one, whose link stops working
  const [row] = await rest('admin_invites', 'POST', { email, role, token_hash: await sha(token), mail_code: code, mail_token: token })
  let mailed = false
  try {
    const res = await fetch(MAIL_FORM, { method: 'POST', body: JSON.stringify({ invite: code }), signal: AbortSignal.timeout(25000) })
    mailed = (await res.json()).ok === true
  } catch (e) { console.error('invitation email failed', String(e)) }
  await rest(`admin_invites?id=${is(row.id)}`, 'PATCH', { mail_code: null, mail_token: null })
  return reply({ mailed, link: link(token) })
}

// for the Google script: the email that belongs to a one-time code
async function mail({ code }) {
  if (!/^[0-9a-f-]{36}$/.test(code ?? '')) return no('not allowed', 401)
  const [row] = await rest(`admin_invites?select=id,email,role,mail_token&mail_token=not.is.null&mail_code=${is(code)}`)
  if (!row) return no('not allowed', 401)
  await rest(`admin_invites?id=${is(row.id)}`, 'PATCH', { mail_code: null, mail_token: null })
  const url = link(row.mail_token)
  const can = row.role === 'editor' ? 'You can see and edit the reservations, the trips, the events and the website.' : 'You can see the reservations, the trips, the events and the website. You can\'t change them.'
  const p = (text, style = '') => `<p style="margin:0 0 20px;font-size:16px;line-height:1.5;${style}">${text}</p>`
  return reply({
    to: row.email,
    subject: 'You are invited to the Infinity Vibes admin',
    text: `Hello,\n\nYou are invited to the Infinity Vibes admin.\n${can}\n\nOpen this link and choose your password:\n${url}\n\nThe link works once, for 7 days, and only for you. Please don't forward it.\nIf you don't know Infinity Vibes, ignore this email.`,
    html: `<div style="max-width:480px;margin:0 auto;padding:32px 24px;font-family:Poppins,Arial,sans-serif;color:#000"><img src="${SITE}/imgs/favicon-192.png" width="72" height="72" alt="Infinity Vibes" style="display:block;margin:0 0 24px"><h1 style="margin:0 0 16px;font-size:24px;line-height:1.25">You are invited to the Infinity Vibes admin</h1>${p(can)}<p style="margin:0 0 24px"><a href="${url}" style="display:inline-block;padding:14px 28px;border-radius:99px;background:#4949ea;color:#fff;font-size:16px;font-weight:bold;text-decoration:none">Accept and choose a password</a></p>${p('The link works once, for 7 days, and only for you. Please don\'t forward it. If you don\'t know Infinity Vibes, ignore this email.', 'color:#4d4d4d;font-size:14px')}</div>`,
  })
}

const gone = 'This invitation is no longer valid. Ask for a new one.'
const byToken = async (token) => `admin_invites?token_hash=${is(await sha(String(token ?? '')))}&expires_at=gt.${new Date().toISOString()}`

async function open({ token }) {
  const [row] = await rest(`${await byToken(token)}&select=email,role`)
  return row ? reply({ email: row.email, role: row.role }) : no(gone)
}

async function accept({ token, password }) {
  if (typeof password !== 'string' || password.length < 8 || password.length > 72) return no('Choose a password of 8 to 72 characters.')
  // taking the invitation away first: a link clicked twice works once
  const [row] = await rest(await byToken(token), 'DELETE')
  if (!row) return no(gone)
  const fail = async (error) => { await rest('admin_invites', 'POST', row); return no(error) }
  try {
    const login = { email: row.email, password, email_confirm: true }
    let res = await call('/auth/v1/admin/users', 'POST', login)
    if (!res.ok && (res.data?.error_code ?? res.data?.code) === 'email_exists') {
      const id = await rest('rpc/login_id', 'POST', { p_email: row.email })
      if ((await rest(`admins?select=user_id&user_id=${is(id)}`)).length) return no('You are already on the team. Sign in with your password.')
      res = await call(`/auth/v1/admin/users/${id}`, 'PUT', { password, email_confirm: true })
    }
    if (!res.ok) {
      console.error('login refused', res.status, res.data?.error_code)
      return fail(res.data?.error_code === 'weak_password' ? 'This password is too easy to guess. Choose another one.' : 'Something went wrong. Please try again.')
    }
    await rest('admins', 'POST', { user_id: res.data.id, email: row.email, role: row.role })
    return reply({ email: row.email })
  } catch (e) {
    console.error(String(e))
    return fail('Something went wrong. Please try again.')
  }
}

export async function handler(req) {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const body = await req.json()
    if (body.action === 'open') return await open(body)
    if (body.action === 'accept') return await accept(body)
    if (body.action === 'mail') return await mail(body)
    if (body.action !== 'invite') return no('unknown action')
    return await isOwner(req) ? await invite(body) : no('Only the main admin can invite people.', 401)
  } catch (e) {
    console.error(String(e))
    return no('Something went wrong. Please try again.', 500)
  }
}

globalThis.Deno?.serve(handler)
