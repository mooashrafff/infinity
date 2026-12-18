import { useCallback, useEffect, useState } from 'react'
import { Button } from '../components/Button'
import { ar, seo } from '../data/ar'
import { defaults } from '../data/content'
import { arabic, norm } from '../lib/lang'
import { db, q } from './db'
import { groups } from './sections'

const hasWords = (v) => /[a-z]{2}/i.test(v) && !/^Infinity( Vibes)?$/.test(v)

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
    texts: pick([t.name, t.description ?? '', t.meeting_point ?? '', ...t.inclusions, ...(t.extras ?? []), ...t.trip_options.map((o) => o.label), ...t.packages.flatMap((p) => [p.name, p.board ?? ''])]),
  }))
  for (const g of groups) for (const s of g.sections) out.push({ name: `${g.name}: ${s.label}`, texts: pick(textsIn(s.fields, { ...defaults[s.key], ...rows[s.key]?.value })) })
  out.push({ name: 'Google titles and descriptions', texts: pick(Object.keys(seo)) })
  out.push({ name: 'Buttons, forms and small texts', texts: pick(Object.keys(ar)) })
  return out.filter((g) => g.texts.length)
}

// The Arabic tab: one page_content row ("arabic") with { English text: Arabic text }, only what differs from src/data/ar.js
export function ArabicEditor({ act, canEdit, dirty }) {
  const [rows, setRows] = useState(null)
  const [list, setList] = useState([])
  const [draft, setDraft] = useState({})
  const [changed, setChanged] = useState(false)
  const [busy, setBusy] = useState(false)
  const [find, setFind] = useState('')

  const load = useCallback(async () => {
    const [content, trips] = await Promise.all([
      q(db.from('page_content').select('key, value, updated_at')),
      q(db.from('trips').select('*, trip_options(label), packages(name, board)').order('sort')),
    ])
    const byKey = Object.fromEntries(content.map((r) => [r.key, r]))
    setRows(byKey)
    setDraft(byKey.arabic?.value.texts ?? {})
    const all = collect(byKey, trips)
    // what has no Arabic yet comes first
    const none = all.flatMap((g) => g.texts).filter((t) => !arabic(t, ar, byKey.arabic?.value.texts))
    setList([{ name: 'Not translated yet', texts: none, first: true }, ...all.map((g) => ({ ...g, texts: g.texts.filter((t) => !none.includes(t)) })).filter((g) => g.texts.length)])
  }, [])
  useEffect(() => { act(load, null) }, [act, load])

  useEffect(() => { dirty.current = changed || busy }, [dirty, changed, busy])
  useEffect(() => {
    const warn = (e) => { if (dirty.current) e.preventDefault() }
    window.addEventListener('beforeunload', warn)
    return () => {
      window.removeEventListener('beforeunload', warn)
      dirty.current = false
    }
  }, [dirty])

  if (!rows) return <p>Loading texts...</p>
  const row = rows.arabic

  async function onSubmit(e) {
    e.preventDefault()
    setBusy(true)
    await act(async () => {
      const texts = Object.fromEntries(Object.entries(draft).map(([k, v]) => [k, v.trim()]).filter(([k, v]) => v && v !== arabic(k, ar)))
      const next = { key: 'arabic', value: { texts }, updated_at: new Date().toISOString() }
      const data = await q(row
        ? db.from('page_content').update(next).eq('key', 'arabic').eq('updated_at', row.updated_at).select()
        : db.from('page_content').insert(next).select())
      if (!data.length) throw new Error('Not saved: the Arabic texts were changed somewhere else. Copy your text, reload the page and try again.')
      setRows((all) => ({ ...all, arabic: data[0] }))
      setDraft(texts)
      setChanged(false)
    }, 'Saved. It is live on the Arabic site now')
    setBusy(false)
  }

  const word = find.trim().toLowerCase()
  const value = (t) => draft[t] ?? arabic(t, ar) ?? ''
  const shown = list.map((g) => ({ ...g, texts: word ? g.texts.filter((t) => t.toLowerCase().includes(word) || value(t).includes(word)) : g.texts })).filter((g) => g.texts.length || (g.first && !word))

  return (
    <form className="mgr-edit" onSubmit={onSubmit}>
      <div className="mgr__bar mgr-savebar">
        <h1>Arabic</h1>
        <a className="mgr__link" href="/ar" target="_blank" rel="noreferrer">View Arabic site ↗</a>
        {canEdit && <span className="mgr-savebar__actions" data-idle={!changed && !busy}>
          {changed && <Button type="button" variant="outline" disabled={busy} onClick={() => { setDraft(row?.value.texts ?? {}); setChanged(false) }}>Undo</Button>}
          <Button type="submit" disabled={busy || !changed}>{busy ? 'Please wait...' : changed ? 'Save' : 'Saved'}</Button>
        </span>}
      </div>
      <fieldset disabled={busy} aria-label="Arabic texts">
        <p className="mgr__muted">The Arabic for every text on the site. A text without Arabic is shown in English. If you change an English text or add a trip, its new text appears under &quot;Not translated yet&quot;.</p>
        <input className="mgr__search" type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Find a text in English or Arabic" aria-label="Find a text" />
        <div className="mgr-list">
          {shown.map((g) => (
            <details key={g.name + Boolean(word)} className="mgr-item" open={Boolean(g.first || word)}>
              <summary>{g.name} ({g.texts.length})</summary>
              <div className="mgr__grid mgr-arabic">
                {g.texts.length === 0 && <p className="mgr__muted">Everything is translated.</p>}
                {g.texts.map((t) => (
                  <label key={t}>{t}
                    <textarea dir="rtl" lang="ar" rows={Math.min(5, Math.ceil(t.length / 70))} value={value(t)} disabled={!canEdit} onChange={(e) => { setDraft({ ...draft, [t]: e.target.value }); setChanged(true) }} />
                  </label>
                ))}
              </div>
            </details>
          ))}
        </div>
      </fieldset>
    </form>
  )
}
