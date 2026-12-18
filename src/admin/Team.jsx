import { useCallback, useEffect, useState } from 'react'
import { Button } from '../components/Button'
import { callTeam, db, q } from './db'

const roles = [['viewer', 'Can view'], ['editor', 'Can edit']]

// Main admin only. The database refuses these changes from anyone else (supabase/migrations/20261219000000_admin_team.sql)
export function Team({ act }) {
  const [people, setPeople] = useState(null)
  const [invites, setInvites] = useState([])
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(null) // { email, mailed, link }

  const load = useCallback(() => act(async () => {
    const [a, i] = await Promise.all([
      q(db.from('admins').select('user_id, email, role').order('created_at')),
      q(db.from('admin_invites').select('id, email, role, expires_at').order('created_at', { ascending: false })),
    ])
    setPeople(a)
    setInvites(i)
  }, null), [act])
  useEffect(() => { load() }, [load])

  const invite = async (email, role) => {
    setBusy(true)
    setSent(null)
    const ok = await act(async () => {
      const r = await callTeam({ action: 'invite', email, role })
      setSent({ email, ...r })
      await load()
      return true
    }, null)
    setBusy(false)
    return ok
  }
  async function onSubmit(e) {
    e.preventDefault()
    const form = e.currentTarget, f = new FormData(form)
    if (await invite(f.get('email').trim(), f.get('role'))) form.reset()
  }
  // a change that touches no row was refused
  const changed = (rows) => { if (!rows.length) throw new Error('Not changed. Reload the page and try again.') }
  const setRole = (p, role) => act(async () => {
    changed(await q(db.from('admins').update({ role }).eq('user_id', p.user_id).select('user_id')))
    await load()
  }, `${p.email}: ${Object.fromEntries(roles)[role].toLowerCase()}`)
  const remove = (p) => confirm(`Remove ${p.email} from the team? They lose access right away.`) && act(async () => {
    changed(await q(db.from('admins').delete().eq('user_id', p.user_id).select('user_id')))
    await load()
  }, `${p.email} removed`)
  const cancel = (i) => confirm(`Cancel the invitation of ${i.email}? The link in the email stops working.`) && act(async () => {
    await q(db.from('admin_invites').delete().eq('id', i.id))
    setSent(null)
    await load()
  }, 'Invitation cancelled')

  if (!people) return <p>Loading team...</p>
  return (
    <section className="mgr-team">
      <div className="mgr__bar"><h1>Team</h1></div>
      <form className="mgr-team__box" onSubmit={onSubmit}>
        <h2>Invite someone</h2>
        <fieldset className="mgr-team__form" disabled={busy}>
          <label>Email<input name="email" type="email" required maxLength={254} autoComplete="off" placeholder="name@example.com" /></label>
          <label>Access<select name="role" defaultValue="viewer">{roles.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
          <Button type="submit" disabled={busy}>{busy ? 'Sending...' : 'Send invitation'}</Button>
        </fieldset>
        <small><b>Can view</b>: sees everything, including guest names and phone numbers, changes nothing. <b>Can edit</b>: also changes reservations, trips, events and the website. Only you can invite or remove people.</small>
        {sent && (
          <div className="mgr-team__sent" role="status">
            <p>{sent.mailed ? <><b>Invitation sent to {sent.email}.</b> If they don&apos;t see it, ask them to look in Spam.</> : <><b>The email to {sent.email} could not be sent.</b> Copy the link and send it to them yourself, for example on WhatsApp.</>}</p>
            <button type="button" className="mgr__link" onClick={() => act(() => navigator.clipboard.writeText(sent.link), 'Link copied')}>Copy the invitation link</button>
          </div>
        )}
      </form>

      <ul className="mgr-team__list">
        {people.map((p) => (
          <li key={p.user_id}>
            <b>{p.email ?? 'No email'}</b>
            {p.role === 'owner' ? <span className="mgr-team__tag">Main admin</span> : (
              <>
                <select value={p.role} onChange={(e) => setRole(p, e.target.value)} aria-label={`Access of ${p.email}`}>{roles.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
                <button type="button" className="mgr__danger" onClick={() => remove(p)} aria-label={`Remove ${p.email}`}>Remove</button>
              </>
            )}
          </li>
        ))}
        {invites.map((i) => (
          <li key={i.id}>
            <span><b>{i.email}</b><small>{new Date(i.expires_at) < new Date() ? 'Invitation is too old, send it again' : 'Invited, not accepted yet'} · {Object.fromEntries(roles)[i.role]}</small></span>
            <button type="button" className="mgr__link" disabled={busy} onClick={() => invite(i.email, i.role)}>Send again</button>
            <button type="button" className="mgr__danger" onClick={() => cancel(i)} aria-label={`Cancel the invitation of ${i.email}`}>Cancel</button>
          </li>
        ))}
      </ul>
    </section>
  )
}

// What the link in the invitation email opens: choose a password and you are in
export function Invite({ token, onDone }) {
  const [who, setWho] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => { callTeam({ action: 'open', token }).then(setWho, (e) => setError(e.message)) }, [token])

  async function onSubmit(e) {
    e.preventDefault()
    const password = new FormData(e.currentTarget).get('password')
    setBusy(true)
    setError('')
    try {
      const { email } = await callTeam({ action: 'accept', token, password })
      await db.auth.signInWithPassword({ email, password }) // if this fails they simply see the sign in page
      onDone()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }
  if (!who) {
    return (
      <div className="mgr-center">
        <p>{error || 'Opening your invitation...'}</p>
        {error && <Button variant="outline" onClick={onDone}>Go to sign in</Button>}
      </div>
    )
  }
  return (
    <form className="mgr-login" onSubmit={onSubmit}>
      <h1>Join the team</h1>
      <p>You are invited to the Infinity Vibes admin. Choose a password, you will use it every time you sign in.</p>
      <label>Email<input name="email" type="email" value={who.email} readOnly autoComplete="username" /></label>
      <label>Password<input name="password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" /><small>8 characters or more</small></label>
      {error && <p className="mgr__error" role="alert">{error}</p>}
      <Button type="submit" disabled={busy}>{busy ? 'One moment...' : 'Join'}</Button>
    </form>
  )
}
