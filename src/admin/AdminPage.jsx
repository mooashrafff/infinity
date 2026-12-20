import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, CalendarCheck, Globe, Languages, Map, MessageCircle, PartyPopper, Phone, Smartphone, Users } from 'lucide-react'
import { Button } from '../components/Button'
import { Popup } from '../components/Popup'
import { day, photo } from '../lib/api'
import { waLink } from '../lib/content'
import { Content } from './ContentEditor'
import { ArabicEditor } from './ArabicEditor'
import { autoArabic } from './arabic'
import { hasWords, tripTexts } from './sections'
import { ar } from '../data/ar'
import { arabic } from '../lib/lang'
import { Invite, Team } from './Team'
import { install, installed, turnOff, useAppFiles, usePush } from './app'
import { db, photoTypes, q, removePhotos, uploadPhoto } from './db'
import './admin.css'

const statuses = [
  ['new', 'New'], ['confirmed', 'Confirmed'], ['deposit_paid', '50% paid'], ['paid', 'Paid in full'], ['cancelled', 'Cancelled'],
]
const statusLabel = Object.fromEntries(statuses)
const tabs = [['reservations', 'Reservations', CalendarCheck], ['trips', 'Trips', Map], ['events', 'Events', PartyPopper], ['website', 'Website', Globe], ['arabic', 'Arabic', Languages]]
const teamTab = ['team', 'Team', Users]
const tones = ['blue', 'lime', 'grey']
const egp = (n) => (n == null ? 'On request' : `${n.toLocaleString('en-US')} EGP`)
const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// Looks for new reservations every 30 seconds while the admin page is open, also when another browser tab is in front.
// Gives how many still have the status New, and calls onNew for the ones that just came in
function useNewReservations(on, onNew) {
  const [waiting, setWaiting] = useState([])
  const seen = useRef(null) // time of the newest one we know, null = first look
  const check = useCallback(async () => {
    const { data } = await db.from('reservations')
      .select('id, name, created_at, departure:departures(option:trip_options(trip:trips(name)))')
      .eq('status', 'new').order('created_at', { ascending: false }).limit(99)
    if (!data) return // offline or signed out: the next look tries again
    const fresh = seen.current === null ? [] : data.filter((r) => r.created_at > seen.current)
    seen.current = [seen.current ?? '', ...data.map((r) => r.created_at)].sort().at(-1)
    setWaiting(data)
    if (fresh.length) onNew(fresh)
  }, [onNew])
  useEffect(() => {
    if (!on) return
    check()
    const t = setInterval(check, 30000)
    const back = () => { if (!document.hidden) check() } // phones stop the timer while the app is in the background
    document.addEventListener('visibilitychange', back)
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', back) }
  }, [on, check])
  return [waiting.length, check]
}

export default function AdminPage() {
  const [session, setSession] = useState(undefined) // undefined = still checking
  const [role, setRole] = useState(null) // null = still checking, '' = not on the team, 'error' = could not check
  const isAdmin = ['owner', 'editor', 'viewer'].includes(role), canEdit = role === 'owner' || role === 'editor'
  const [invite, setInvite] = useState(() => new URLSearchParams(location.hash.slice(1)).get('invite'))
  const [tab, setTab] = useState('reservations')
  const [flash, setFlash] = useState(null) // { text, error }
  const dirty = useRef(false) // unsaved changes in the content editor
  const userId = session?.user.id
  const [push, turnOnPush] = usePush(isAdmin)
  const pushRef = useRef(push)
  useEffect(() => { pushRef.current = push }, [push])
  const [steps, setSteps] = useState(false) // how to add the app by hand
  useAppFiles()

  useEffect(() => {
    document.title = 'Admin | Infinity Vibes'
    const robots = Object.assign(document.createElement('meta'), { name: 'robots', content: 'noindex' })
    document.head.append(robots)
    return () => robots.remove()
  }, [])
  useEffect(() => {
    db.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = db.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])
  useEffect(() => {
    setRole(null)
    if (userId) db.from('admins').select('role').eq('user_id', userId).maybeSingle().then(({ data, error }) => setRole(error ? 'error' : data?.role ?? ''))
  }, [userId])
  useEffect(() => {
    if (!flash) return
    const t = setTimeout(() => setFlash(null), flash.long ? 15000 : flash.error ? 6000 : 2000)
    return () => clearTimeout(t)
  }, [flash])

  const [arrived, setArrived] = useState(0) // goes up when a reservation comes in, so the list loads again
  const onNew = useCallback((fresh) => {
    const text = fresh.length > 1 ? `${fresh.length} new reservations` : `New reservation: ${fresh[0].name}, ${fresh[0].departure?.option?.trip?.name ?? 'trip'}`
    setFlash({ text, long: true })
    setArrived((n) => n + 1)
    try {
      if (pushRef.current !== 'on' && 'Notification' in window && Notification.permission === 'granted') {
        const n = new Notification('Infinity Vibes', { body: text, icon: '/imgs/favicon-192.png', tag: fresh[0].id })
        n.onclick = () => { window.focus(); n.close() }
      }
    } catch { /* Chrome on Android doesn't allow it from a page: the message on the page is enough */ }
  }, [])
  const [waiting, checkNew] = useNewReservations(isAdmin, onNew)
  useEffect(() => { document.title = `${waiting ? `(${waiting}) ` : ''}Admin | Infinity Vibes`; if (isAdmin) navigator.setAppBadge?.(waiting).catch(() => {}) }, [waiting, isAdmin])

  // New English texts get their Arabic by themselves: a few seconds after the last save, and when the admin opens (what an
  // earlier visit left behind). The Arabic tab does it itself
  const [arabicAt, setArabicAt] = useState(0) // goes up when texts were translated, so the trips know
  const soon = useRef()
  const translateSoon = useCallback((wait, quiet) => {
    clearTimeout(soon.current)
    soon.current = setTimeout(() => autoArabic().then((n) => {
      if (!n) return
      setArabicAt((x) => x + 1)
      setFlash({ text: n === 1 ? '1 new text translated to Arabic' : `${n} new texts translated to Arabic` })
    }, (e) => { console.error(e); if (!quiet) setFlash({ text: `Saved, but not in Arabic yet: ${e.message} It tries again when you open the admin.`, error: true }) }), wait)
  }, [])
  useEffect(() => {
    if (canEdit) translateSoon(2000, true)
    return () => clearTimeout(soon.current)
  }, [canEdit, translateSoon])
  const english = useRef(false) // is the open tab one where English texts are changed
  useEffect(() => {
    english.current = canEdit && ['trips', 'events', 'website'].includes(tab)
    if (tab === 'arabic') clearTimeout(soon.current)
  }, [canEdit, tab])

  // every write goes through here so success and failure are always shown
  const act = useCallback(async (fn, done = 'Saved') => {
    try {
      const result = await fn()
      if (done) setFlash({ text: done }) // loads pass null: errors only
      if (done && english.current) translateSoon(4000)
      return result
    } catch (e) {
      // 23503 = foreign key: something still points at the row (bookings on a date/package/trip)
      const text = e.code === '23503' ? 'Can\'t delete: it still has reservations. Hide the trip or cancel the bookings instead.' : (e.message ?? String(e))
      setFlash({ text, error: true })
    }
  }, [translateSoon])

  if (invite) return <Invite token={invite} onDone={() => { history.replaceState(null, '', '/admin'); setInvite(null) }} />
  if (session === undefined) return <p className="mgr-center">Loading...</p>
  if (!session) return <Login />
  if (role === null) return <p className="mgr-center">Checking access...</p>
  if (!isAdmin) {
    return (
      <div className="mgr-center">
        <p>{role === 'error' ? 'Your access could not be checked. Check your internet and try again.' : `${session.user.email} is not an admin.`}</p>
        {role === 'error' && <Button onClick={() => location.reload()}>Try again</Button>}
        <Button variant="outline" onClick={() => db.auth.signOut()}>Sign out</Button>
      </div>
    )
  }

  return (
    <div className="mgr">
      <header className="mgr__top">
        {installed ? <b className="mgr__brand">Infinity Vibes <span>admin</span></b> : <Link to="/" className="mgr__brand">Infinity Vibes <span>admin</span></Link>}
        <nav className="mgr__tabs" aria-label="Admin sections">
          {(role === 'owner' ? [...tabs, teamTab] : tabs).map(([k, label, Icon]) => (
            <button key={k} type="button" aria-current={tab === k ? 'page' : undefined} onClick={() => { if (!dirty.current || confirm('Leave without saving your changes?')) { setTab(k); scrollTo(0, 0) } }}><Icon size={22} aria-hidden="true" /><span>{label}</span>{k === 'reservations' && waiting > 0 && <b className="mgr__count" aria-label={`${waiting} new`}>{waiting}</b>}</button>
          ))}
        </nav>
        {push === 'off' && <button type="button" className="mgr__cta" onClick={() => act(turnOnPush, 'Notifications are on')}><Bell size={16} aria-hidden="true" />Turn on notifications</button>}
        {!installed && <button type="button" className="mgr__cta mgr__phone" onClick={async () => { if (!await install()) setSteps(true) }}><Smartphone size={16} aria-hidden="true" />Make it an app</button>}
        <span className="mgr__who">{session.user.email}</span>
        {!canEdit && <span className="mgr-team__tag">View only</span>}
        <button type="button" className="mgr__link" onClick={async () => { await turnOff().catch(() => {}); db.auth.signOut() }}>Sign out</button>
      </header>
      {steps && <AppSteps onClose={() => setSteps(false)} />}
      {flash && <p className={`mgr__flash${flash.error ? ' is-error' : ''}`} role={flash.error ? 'alert' : 'status'}>{flash.text}</p>}
      <main className="mgr__main">
        {tab === 'reservations' && <Reservations act={act} canEdit={canEdit} arrived={arrived} onChange={checkNew} />}
        {tab === 'trips' && <Trips act={act} canEdit={canEdit} arabicAt={arabicAt} onArabic={() => { setTab('arabic'); scrollTo(0, 0) }} />}
        {tab === 'events' && <Content key="events" act={act} canEdit={canEdit} dirty={dirty} only="Events" />}
        {tab === 'website' && <Content key="website" act={act} canEdit={canEdit} dirty={dirty} except="Events" />}
        {tab === 'arabic' && <ArabicEditor act={act} canEdit={canEdit} dirty={dirty} />}
        {tab === 'team' && role === 'owner' && <Team act={act} />}
      </main>
    </div>
  )
}

function AppSteps({ onClose }) {
  const apple = /iPhone|iPad|Macintosh/.test(navigator.userAgent)
  return (
    <Popup title="app-steps-title" className="iv-contact__pop" onClose={onClose}>
      <div className="mgr-steps">
        <img src="/imgs/apple-touch-icon.png" alt="" width="72" height="72" />
        <h2 id="app-steps-title">Make it an app</h2>
        {apple ? (
          <ol>
            <li>Tap the <b>Share</b> button of your browser (the square with the arrow up). If you don&apos;t see it, tap the three dots first.</li>
            <li>Scroll down and tap <b>Add to Home Screen</b>, then <b>Add</b>.</li>
            <li>Open <b>Infinity Admin</b> from your home screen and sign in once.</li>
            <li>Tap <b>Turn on notifications</b> at the top and choose <b>Allow</b>.</li>
          </ol>
        ) : (
          <ol>
            <li>Tap the three dots of your browser, at the top right.</li>
            <li>Tap <b>Add to Home screen</b>, then <b>Install</b>.</li>
            <li>Open <b>Infinity Admin</b> from your apps and tap <b>Turn on notifications</b>.</li>
          </ol>
        )}
      </div>
    </Popup>
  )
}

function Login() {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function onSubmit(e) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setBusy(true)
    const { error } = await db.auth.signInWithPassword({ email: f.get('email'), password: f.get('password') })
    setBusy(false)
    setError(error ? error.message : '')
  }
  return (
    <form className="mgr-login" onSubmit={onSubmit}>
      <h1>Admin sign in</h1>
      <label>Email<input name="email" type="email" required autoComplete="username" /></label>
      <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
      {error && <p className="mgr__error" role="alert">{error}</p>}
      <Button type="submit" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</Button>
    </form>
  )
}

/* ---------- reservations ---------- */

// Egyptian numbers are often typed without the country code
const whatsapp = (phone) => {
  const n = phone.replace(/\D/g, '').replace(/^00/, '')
  return waLink(n.startsWith('0') ? `2${n}` : n)
}

function Reservations({ act, canEdit, arrived, onChange }) {
  const [rows, setRows] = useState(null)
  const [filter, setFilter] = useState('open')
  const [search, setSearch] = useState('')

  const load = useCallback(() => act(async () => {
    // ponytail: newest 1000 only, add paging when bookings outgrow it
    setRows(await q(db.from('reservations')
      .select('*, departure:departures(departs_on, option:trip_options(label, trip:trips(name))), package:packages(name)')
      .order('created_at', { ascending: false }).limit(1000)))
  }, null), [act])
  useEffect(() => { load() }, [load, arrived])

  if (!rows) return <p>Loading reservations...</p>

  const counts = Object.fromEntries(statuses.map(([k]) => [k, rows.filter((r) => r.status === k).length]))
  const needle = search.trim().toLowerCase()
  const shown = rows.filter((r) =>
    (filter === 'all' || (filter === 'open' ? r.status !== 'cancelled' : r.status === filter))
    && (!needle || [r.name, r.phone, r.email, r.departure?.option?.trip?.name].some((v) => v?.toLowerCase().includes(needle))))

  const setStatus = (r, status) => act(async () => {
    await q(db.from('reservations').update({ status }).eq('id', r.id))
    setRows((all) => all.map((x) => (x.id === r.id ? { ...x, status } : x)))
    onChange()
  }, `${r.name}: ${statusLabel[status]}`)

  const remove = (r) => confirm(`Delete ${r.name}'s reservation? This can't be undone. (Cancelling keeps a record.)`) && act(async () => {
    await q(db.from('reservations').delete().eq('id', r.id))
    setRows((all) => all.filter((x) => x.id !== r.id))
    onChange()
  }, 'Reservation deleted')

  return (
    <section>
      <div className="mgr__bar">
        <h1>Reservations</h1>
        <Button variant="outline" onClick={load}>Refresh</Button>
      </div>
      <div className="mgr__chips" role="group" aria-label="Filter by status">
        {[['open', 'All open', rows.length - counts.cancelled], ...statuses.map(([k, l]) => [k, l, counts[k]]), ['all', 'Everything', rows.length]].map(([k, l, n]) => (
          <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)}>{l} <b>{n}</b></button>
        ))}
      </div>
      <input className="mgr__search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, phone, email or trip..." aria-label="Search reservations" />

      {shown.length === 0 ? <p className="mgr__muted">No reservations here.</p> : (
        <div className="mgr__tablewrap">
          <table className="mgr__table mgr__cards">
            <thead>
              <tr><th>Booked</th><th>Guest</th><th>Trip</th><th>Package</th><th>Pax</th><th>Total</th><th>Status</th>{canEdit && <th><span className="mgr__sr">Actions</span></th>}</tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id} className={`is-${r.status}`}>
                  <td>{new Date(r.created_at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}<small>#{r.id.slice(0, 8).toUpperCase()}</small></td>
                  <td>
                    <b>{r.name}</b>
                    <a href={`tel:${r.phone.replace(/[^\d+]/g, '')}`}>{r.phone}</a>
                    {r.email && <a href={`mailto:${r.email}`}>{r.email}</a>}
                    {r.notes && <small className="mgr__note">{r.notes}</small>}
                    <span className="mgr__reach mgr__phone">
                      <a href={`tel:${r.phone.replace(/[^\d+]/g, '')}`}><Phone size={16} aria-hidden="true" />Call</a>
                      <a href={whatsapp(r.phone)} target="_blank" rel="noreferrer"><MessageCircle size={16} aria-hidden="true" />WhatsApp</a>
                    </span>
                  </td>
                  <td>
                    <b>{r.departure?.option?.trip?.name ?? '?'}</b>
                    {r.departure && <small>{day(r.departure.departs_on, 'short')} · {r.departure.option.label}</small>}
                  </td>
                  <td data-label="Package">{r.package?.name}</td>
                  <td data-label="Travellers">{r.travellers}</td>
                  <td data-label="Total">{egp(r.total_egp)}</td>
                  <td>
                    <select value={r.status} disabled={!canEdit} onChange={(e) => setStatus(r, e.target.value)} aria-label={`Status for ${r.name}`}>
                      {statuses.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                    </select>
                  </td>
                  {canEdit && <td><button type="button" className="mgr__danger" onClick={() => remove(r)} aria-label={`Delete ${r.name}'s reservation`}>Delete</button></td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

/* ---------- trips ---------- */

function Trips({ act, canEdit, arabicAt, onArabic }) {
  const [trips, setTrips] = useState(null)
  const [booked, setBooked] = useState({}) // departure id -> seats taken
  const [links, setLinks] = useState({})
  const [texts, setTexts] = useState({}) // the Arabic typed in the Arabic tab
  const [selected, setSelected] = useState(null)

  const load = useCallback(async () => {
    const [t, r, l] = await Promise.all([
      q(db.from('trips').select('*, trip_options(*, departures(*)), packages(*)').order('sort').order('sort', { referencedTable: 'trip_options' }).order('departs_on', { referencedTable: 'trip_options.departures' }).order('sort', { referencedTable: 'packages' })),
      q(db.from('reservations').select('departure_id, travellers').neq('status', 'cancelled')),
      q(db.from('page_content').select('key, value').in('key', ['trip_links', 'arabic'])),
    ])
    setLinks(l.find((x) => x.key === 'trip_links')?.value ?? {})
    setTexts(l.find((x) => x.key === 'arabic')?.value.texts ?? {})
    setTrips(t)
    setBooked(r.reduce((m, x) => ({ ...m, [x.departure_id]: (m[x.departure_id] ?? 0) + x.travellers }), {}))
    setSelected((s) => s ?? t[0]?.id ?? null)
  }, [])
  useEffect(() => { act(load, null) }, [act, load, arabicAt])

  const addTrip = () => {
    const name = prompt('Trip name (e.g. Siwa)')?.trim()
    if (!name) return
    act(async () => {
      const [row] = await q(db.from('trips').insert({ name, slug: slugify(name), published: false, sort: (trips?.length ?? 0) + 1 }).select())
      await load()
      setSelected(row.id)
    }, `${name} created (hidden until you publish it)`)
  }

  if (!trips) return <p>Loading trips...</p>
  const trip = trips.find((t) => t.id === selected)
  const english = trip ? new Set(tripTexts(trip).filter((t) => hasWords(t) && !arabic(t, ar, texts))).size : 0

  return (
    <section className="mgr-trips">
      <div className="mgr-pick">
        <select aria-label="Trip" value={trip?.id ?? ''} onChange={(e) => setSelected(e.target.value)}>
          {!trip && <option value="">Pick a trip</option>}
          {trips.map((t) => <option key={t.id} value={t.id}>{t.name}{t.published ? '' : ' (hidden)'}</option>)}
        </select>
        {canEdit && <Button onClick={addTrip}>+ New</Button>}
      </div>
      <aside className="mgr-trips__list">
        <div className="mgr__bar"><h1>Trips</h1>{canEdit && <Button onClick={addTrip}>+ New</Button>}</div>
        <ul>
          {trips.map((t) => (
            <li key={t.id}>
              <button type="button" aria-current={t.id === selected ? 'true' : undefined} onClick={() => setSelected(t.id)}>
                <span className={`mgr__dot mgr__dot--${t.tone}`} aria-hidden="true" />{t.name}
                {!t.published && <small>hidden</small>}
              </button>
            </li>
          ))}
        </ul>
      </aside>
      {trip ? (
        <div className="mgr-trips__main">
        {english > 0 && <p className="mgr-dur__todo mgr-sold">{english === 1 ? '1 text of this trip has' : `${english} texts of this trip have`} no Arabic yet, so the Arabic site shows {english === 1 ? 'it' : 'them'} in English. {canEdit ? 'It is added by itself in a moment. ' : ''}<button type="button" className="mgr__link" onClick={onArabic}>See the Arabic tab</button></p>}
        <fieldset className={`mgr__shell${canEdit ? '' : ' mgr__lock'}`} disabled={!canEdit} aria-label={trip.name}>
          <TripEditor key={trip.id} trip={trip} links={links} booked={booked} act={act} reload={load} onDeleted={() => setSelected(null)} />
        </fieldset>
        </div>
      ) : <p className="mgr__muted">Pick a trip or create one.</p>}
    </section>
  )
}

// Google Drive links of trips and packages: one page_content row, { trip or package id: link }. The files stay on Drive
async function saveLink(id, text) {
  const link = text.trim()
  if (link && !/^https:\/\/\S+$/.test(link)) throw new Error('Not saved: paste the full link, it starts with https://')
  const [row] = await q(db.from('page_content').select('value, updated_at').eq('key', 'trip_links'))
  const value = { ...row?.value, [id]: link }
  if (!link) delete value[id]
  const next = { key: 'trip_links', value, updated_at: new Date().toISOString() }
  const done = await q(row
    ? db.from('page_content').update(next).eq('key', 'trip_links').eq('updated_at', row.updated_at).select()
    : db.from('page_content').insert(next).select())
  if (!done.length) throw new Error('Not saved: someone else saved a link at the same moment. Please try again.')
}

const today = () => new Date().toISOString().slice(0, 10)

function Hotels({ rows, save, del, driveLink }) {
  return rows.length > 0 && (
    <table className="mgr__table mgr__table--compact mgr__packs">
      <thead><tr><th>Name</th><th>Board</th><th>Price (EGP)</th><th><span className="mgr__sr">Actions</span></th></tr></thead>
      <tbody>
        {rows.map((p) => (
          <Fragment key={p.id}>
            <tr>
              <td data-label="Name"><input aria-label="Hotel name" defaultValue={p.name} onBlur={(e) => e.target.value.trim() && e.target.value.trim() !== p.name && save('packages', p.id, { name: e.target.value.trim() })} /></td>
              <td data-label="Board"><input aria-label="Board" defaultValue={p.board} onBlur={(e) => e.target.value.trim() !== p.board && save('packages', p.id, { board: e.target.value.trim() })} /></td>
              <td data-label="Price (EGP)"><input type="number" min="0" aria-label="Price per person" placeholder="on request" defaultValue={p.price_egp ?? ''} onBlur={(e) => {
                const v = e.target.value ? Number(e.target.value) : null
                if (v !== p.price_egp) save('packages', p.id, { price_egp: v })
              }} /></td>
              <td><button type="button" className="mgr__danger" onClick={() => del('packages', p.id, p.name)}>Delete</button></td>
            </tr>
            <tr><td colSpan="4"><label>Hotel photos link, {p.name} <small>Google Drive folder, shared as "Anyone with the link". Empty = no button</small><input {...driveLink(p.id)} /></label></td></tr>
          </Fragment>
        ))}
      </tbody>
    </table>
  )
}

// fields save on blur / change, so there is no "save" button to forget
function TripEditor({ trip, links, booked, act, reload, onDeleted }) {
  const save = (table, id, patch, label) => act(async () => { await q(db.from(table).update(patch).eq('id', id)); await reload() }, label)
  const saveTrip = (patch, label) => save('trips', trip.id, patch, label)
  const onBlurSave = (field, parse = (v) => v) => (e) => {
    const v = parse(e.target.value)
    if (v !== trip[field]) saveTrip({ [field]: v })
  }
  const insert = (table, row, label) => act(async () => { await q(db.from(table).insert(row)); await reload() }, label)
  const del = (table, id, what) => confirm(`Delete ${what}?`) && act(async () => { await q(db.from(table).delete().eq('id', id)); await reload() }, `Deleted ${what}`)

  const driveLink = (id) => ({
    type: 'url', placeholder: 'https://drive.google.com/...', defaultValue: links[id] ?? '',
    onBlur: (e) => e.target.value.trim() !== (links[id] ?? '') && act(async () => { await saveLink(id, e.target.value); await reload() }, 'Link saved'),
  })

  const shared = trip.packages.filter((p) => !p.option_id) // hotels that belong to no single duration
  const addHotel = (row, photos) => act(async () => {
    const [made] = await q(db.from('packages').insert(row).select())
    try { if (photos) await saveLink(made.id, photos) } finally { await reload() }
  }, 'Hotel added')
  const addDuration = (label) => act(async () => {
    const [made] = await q(db.from('trip_options').insert({ trip_id: trip.id, label, sort: Math.max(0, ...trip.trip_options.map((o) => o.sort)) + 1 }).select())
    await reload()
    setTimeout(() => document.getElementById(`duration-${made.id}`)?.scrollIntoView({ block: 'start' }), 50) // the new empty box
  }, `${label} added`)

  const upload = (file) => uploadPhoto(trip.slug, file)

  const setCover = (file) => file && act(async () => {
    const path = await upload(file)
    await q(db.from('trips').update({ cover_image: path }).eq('id', trip.id))
    removePhotos([trip.cover_image])
    await reload()
  }, 'Cover photo updated')
  const addPhotos = (files) => files.length && act(async () => {
    const paths = []
    for (const f of files) paths.push(await upload(f))
    await q(db.from('trips').update({ images: [...trip.images, ...paths] }).eq('id', trip.id))
    await reload()
  }, `${files.length} photo(s) added`)
  const removePhoto = (path) => confirm('Remove this photo?') && act(async () => {
    await q(db.from('trips').update({ images: trip.images.filter((p) => p !== path) }).eq('id', trip.id))
    removePhotos([path])
    await reload()
  }, 'Photo removed')
  const movePhoto = (i) => saveTrip({ images: [trip.images[i], ...trip.images.filter((_, j) => j !== i)] })

  const deleteTrip = () => confirm(`Delete ${trip.name} with all its dates and packages? Trips with bookings can't be deleted, hide them instead.`) && act(async () => {
    await q(db.from('trips').delete().eq('id', trip.id))
    removePhotos([trip.cover_image, ...trip.images]) // only after the row is gone, so a refused delete keeps its photos
    onDeleted()
    await reload()
  }, `${trip.name} deleted`)

  return (
    <div className="mgr-edit">
      <div className="mgr__bar">
        <h2>{trip.name}</h2>
        <label className="mgr__toggle">
          <input type="checkbox" checked={trip.published} onChange={(e) => saveTrip({ published: e.target.checked })} />
          {trip.published ? 'Published' : 'Hidden'}
        </label>
        <label className="mgr__toggle">
          <input type="checkbox" role="switch" checked={trip.sold_out} onChange={(e) => saveTrip({ sold_out: e.target.checked }, e.target.checked ? `${trip.name} is sold out, bookings are closed` : `${trip.name} is open for bookings`)} />
          Sold out
        </label>
        {trip.published && <a className="mgr__link" href={`/trips/${trip.slug}`} target="_blank" rel="noreferrer">View on site ↗</a>}
      </div>

      {trip.sold_out && <p className="mgr-dur__todo mgr-sold">Bookings are closed. The trip stays on the site as "Sold out". Turn it off to open bookings again.</p>}

      <fieldset className="mgr__grid">
        <legend>Details</legend>
        <label>Name<input defaultValue={trip.name} required onBlur={onBlurSave('name', (v) => v.trim())} /></label>
        <label>URL slug<input defaultValue={trip.slug} pattern="[a-z0-9-]+" title="lowercase letters, numbers and dashes" onBlur={onBlurSave('slug', slugify)} /><small>/trips/{trip.slug}</small></label>
        <label>Card colour
          <select value={trip.tone} onChange={(e) => saveTrip({ tone: e.target.value })}>{tones.map((t) => <option key={t}>{t}</option>)}</select>
        </label>
        <label>Order on site<input type="number" defaultValue={trip.sort} onBlur={onBlurSave('sort', Number)} /></label>
        <label className="mgr__wide">Meeting point<input defaultValue={trip.meeting_point ?? ''} onBlur={onBlurSave('meeting_point', (v) => v.trim() || null)} /></label>
        {'description' in trip && (
          <label className="mgr__wide">Short text about the trip <small>the card shows the first two lines, the trip page shows all of it</small>
            <textarea rows="3" maxLength="2000" defaultValue={trip.description ?? ''} onBlur={onBlurSave('description', (v) => v.trim() || null)} />
          </label>
        )}
        <label className="mgr__wide">What's included <small>one per line</small>
          <textarea rows="5" defaultValue={trip.inclusions.join('\n')} onBlur={(e) => {
            const v = e.target.value.split('\n').map((s) => s.trim()).filter(Boolean)
            if (v.join('\n') !== trip.inclusions.join('\n')) saveTrip({ inclusions: v })
          }} />
        </label>
        {'extras' in trip && (
          <label className="mgr__wide">Not included / extra cost <small>one per line, with the price. Example: Safari: 1,350 EGP</small>
            <textarea rows="3" defaultValue={trip.extras.join('\n')} onBlur={(e) => {
              const v = e.target.value.split('\n').map((s) => s.trim()).filter(Boolean)
              if (v.join('\n') !== trip.extras.join('\n')) saveTrip({ extras: v })
            }} />
          </label>
        )}
      </fieldset>

      <fieldset>
        <legend>Photos <small>the card cover is the only photo on the cards, at home and on the Trips page, best 1600 x 1200. Trip page photos 1200 x 1500. Visitors can swipe through all trip page photos</small></legend>
        <div className="mgr-photos">
          <figure>
            {trip.cover_image ? <img src={photo(trip.cover_image)} alt="" /> : <div className="mgr-photos__empty">No cover</div>}
            <figcaption>Card cover <label className="mgr__file">Replace<input type="file" accept={photoTypes} onChange={(e) => { setCover(e.target.files[0]); e.target.value = '' }} /></label></figcaption>
          </figure>
          {trip.images.map((p, i) => (
            <figure key={p}>
              <img src={photo(p)} alt="" />
              <figcaption>
                {i === 0 ? 'Trip page main' : <button type="button" className="mgr__link" onClick={() => movePhoto(i)}>Make main</button>}
                <button type="button" className="mgr__danger" onClick={() => removePhoto(p)}>Remove</button>
              </figcaption>
            </figure>
          ))}
          <label className="mgr-photos__add">+ Add trip page photos<input type="file" multiple accept={photoTypes} onChange={(e) => { addPhotos([...e.target.files]); e.target.value = '' }} /></label>
        </div>
      </fieldset>

      <h2 className="mgr-durs">Durations <small>each one has its own dates, hotels and program. Visitors pick one on the trip page</small></h2>
      {trip.trip_options.map((o) => {
        const hotels = trip.packages.filter((p) => p.option_id === o.id)
        const missing = [!o.departures.some((d) => d.departs_on >= today()) && 'a date', !hotels.length && !shared.length && 'a hotel'].filter(Boolean)
        return (
          <fieldset key={o.id} id={`duration-${o.id}`} className="mgr-dur">
            <legend>{o.label}{missing.length > 0 && <span className="mgr-dur__todo">Add {missing.join(' and ')} to show it on the site</span>}</legend>
            <div className="mgr-row">
              <input aria-label="Duration" defaultValue={o.label} onBlur={(e) => e.target.value.trim() && e.target.value.trim() !== o.label && save('trip_options', o.id, { label: e.target.value.trim() })} />
              <button type="button" className="mgr__danger" onClick={() => del('trip_options', o.id, `${o.label} with its dates and hotels`)}>Delete duration</button>
            </div>

            <h3>Dates</h3>
            {o.departures.length > 0 && (
              <table className="mgr__table mgr__table--compact mgr__dates">
                <thead><tr><th>Date</th><th>Seats</th><th>Booked</th><th><span className="mgr__sr">Actions</span></th></tr></thead>
                <tbody>
                  {o.departures.map((d) => {
                    const taken = booked[d.id] ?? 0
                    const past = d.departs_on < today()
                    return (
                      <tr key={d.id} className={past ? 'is-past' : ''}>
                        <td data-label="Date"><input type="date" aria-label="Departure date" defaultValue={d.departs_on} onBlur={(e) => e.target.value && e.target.value !== d.departs_on && save('departures', d.id, { departs_on: e.target.value })} />{past && <small>past</small>}</td>
                        <td data-label="Seats"><input type="number" min="1" aria-label="Seats" placeholder="no limit" defaultValue={d.seats ?? ''} onBlur={(e) => {
                          const v = e.target.value ? Number(e.target.value) : null
                          if (v !== d.seats) save('departures', d.id, { seats: v })
                        }} /></td>
                        <td data-label="Booked" className={d.seats && taken >= d.seats ? 'is-full' : ''}>{taken}{d.seats ? ` / ${d.seats}` : ''}</td>
                        <td>
                          <label className="mgr__toggle"><input type="checkbox" role="switch" aria-label={`${day(d.departs_on)} is sold out`} disabled={trip.sold_out} checked={trip.sold_out || d.sold_out} onChange={(e) => save('departures', d.id, { sold_out: e.target.checked }, e.target.checked ? `${day(d.departs_on)} is sold out, bookings are closed` : `${day(d.departs_on)} is open for bookings`)} />Sold out</label>
                          <button type="button" className="mgr__danger" onClick={() => del('departures', d.id, `the ${day(d.departs_on)} departure`)}>Delete</button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
            <form className="mgr-row" onSubmit={(e) => {
              e.preventDefault()
              const f = new FormData(e.currentTarget)
              insert('departures', { option_id: o.id, departs_on: f.get('date'), seats: f.get('seats') ? Number(f.get('seats')) : null }, 'Date added')
              e.currentTarget.reset()
            }}>
              <input name="date" type="date" required aria-label="New departure date" />
              <input name="seats" type="number" min="1" placeholder="seats (optional)" aria-label="Seats for new date" />
              <Button type="submit" variant="outline">Add date</Button>
            </form>

            <h3>Hotels <small>price per person, empty = on request</small></h3>
            <Hotels rows={hotels} save={save} del={del} driveLink={driveLink} />
            <form className="mgr-row" onSubmit={(e) => {
              e.preventDefault()
              const f = new FormData(e.currentTarget)
              addHotel({ trip_id: trip.id, option_id: o.id, name: f.get('name').trim(), board: f.get('board').trim() || 'As described', price_egp: f.get('price') ? Number(f.get('price')) : null, sort: trip.packages.length + 1 }, f.get('photos'))
              e.currentTarget.reset()
            }}>
              <input name="name" required placeholder="Hotel or camp name" aria-label="New hotel name" />
              <input name="board" placeholder="Board (e.g. Half Board)" aria-label="New hotel board" />
              <input name="price" type="number" min="0" placeholder="Price" aria-label="New hotel price" />
              <input name="photos" type="url" pattern="https://.*" title="paste the full link, it starts with https://" placeholder="Hotel photos link (optional)" aria-label="New hotel photos link" />
              <Button type="submit" variant="outline">Add hotel</Button>
            </form>

            <h3>Program</h3>
            <label className="mgr-dur__link">Program link, {o.label} <small>Google Drive file or folder, shared as "Anyone with the link". Empty = no button</small><input {...driveLink(o.id)} /></label>
          </fieldset>
        )
      })}

      {shared.length > 0 && (
        <fieldset className="mgr-dur">
          <legend>Hotels for every duration</legend>
          <Hotels rows={shared} save={save} del={del} driveLink={driveLink} />
        </fieldset>
      )}

      <fieldset className="mgr-dur mgr-dur--new">
        <legend>{trip.trip_options.length ? 'Add another duration' : 'Add a duration'} <small>you get an empty box for its dates, hotels and program</small></legend>
        <form className="mgr-row" onSubmit={(e) => {
          e.preventDefault()
          addDuration(new FormData(e.currentTarget).get('label').trim())
          e.currentTarget.reset()
        }}>
          <input name="label" required pattern=".*\S.*" placeholder="e.g. 5 Days / 4 Nights" aria-label="New duration" />
          <Button type="submit">+ Add duration</Button>
        </form>
      </fieldset>

      <div className="mgr__dangerzone">
        <button type="button" className="mgr__danger" onClick={deleteTrip}>Delete trip</button>
      </div>
    </div>
  )
}
