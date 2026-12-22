import { useCallback, useEffect, useRef, useState } from 'react'
import { Button } from '../components/Button'
import { defaults } from '../data/content'
import { photo } from '../lib/api'
import { db, photoTypes, q, removePhotos, uploadPhoto } from './db'
import { groups } from './sections'

const isArray = (f) => ['lines', 'photos', 'list'].includes(f.type)
const blank = (fields) => Object.fromEntries(fields.map((f) => [f.name, isArray(f) ? [] : f.type === 'select' ? f.options[0] : '']))

// what gets saved: trimmed, without empty lines
function clean(fields, value) {
  const out = { ...value }
  for (const f of fields) {
    const v = value[f.name] ?? (isArray(f) ? [] : undefined) // older items don't have the fields added later
    if (f.type === 'lines') out[f.name] = v.map((s) => s.trim()).filter(Boolean)
    else if (f.type === 'list') out[f.name] = v.map((x) => clean(f.fields, x))
    else if (f.type === 'number') out[f.name] = Number(v)
    else if (typeof v === 'string') out[f.name] = v.trim()
  }
  return out
}

const photosIn = (fields, value) => fields.flatMap((f) => {
  const v = value[f.name]
  if (!v) return []
  if (f.type === 'photo') return [v]
  if (f.type === 'photos') return v
  return f.type === 'list' ? v.flatMap((x) => photosIn(f.fields, x)) : []
})

// only: show a single group (the Events tab). except: everything but that group (the Website tab)
export function Content({ act, canEdit, dirty, only, except }) {
  const shown = groups.filter((g) => (only ? g.name === only : g.name !== except))
  const [rows, setRows] = useState(null) // key -> { value, updated_at }
  const [missing, setMissing] = useState(false)
  const [selected, setSelected] = useState(shown[0].sections[0].key)

  const load = useCallback(async () => {
    const { data, error } = await db.from('page_content').select('key, value, updated_at')
    if (error?.code === 'PGRST205' || error?.code === '42P01') return setMissing(true) // no such table
    if (error) throw error
    setRows(Object.fromEntries(data.map((r) => [r.key, r])))
  }, [])
  useEffect(() => { act(load, null) }, [act, load])

  if (missing) {
    return (
      <div className="mgr-setup">
        <h1>One step left</h1>
        <p>The database needs one new table before you can edit the website here.</p>
        <ol>
          <li>Open your project in Supabase and go to <b>SQL Editor</b>.</li>
          <li>Paste everything from <code>supabase/migrations/20261217000000_page_content.sql</code> and press <b>Run</b>.</li>
          <li>Reload this page.</li>
        </ol>
      </div>
    )
  }
  if (!rows) return <p>Loading content...</p>

  const group = shown.find((g) => g.sections.some((s) => s.key === selected))
  const section = group.sections.find((s) => s.key === selected)
  const pick = (key) => {
    if (key === selected || (dirty.current && !confirm('Leave without saving your changes?'))) return
    setSelected(key)
  }

  return (
    <section className="mgr-trips">
      <div className="mgr-pick">
        <select aria-label="Section" value={selected} onChange={(e) => pick(e.target.value)}>
          {shown.map((g) => (
            <optgroup key={g.name} label={g.name}>
              {g.sections.map((s) => <option key={s.key} value={s.key}>{s.label}{rows[s.key]?.value.hidden ? ' (hidden)' : ''}</option>)}
            </optgroup>
          ))}
        </select>
      </div>
      <aside className="mgr-trips__list">
        {shown.map((g) => (
          <div key={g.name} className="mgr-group">
            <h2>{g.name}</h2>
            <ul>
              {g.sections.map((s) => (
                <li key={s.key}>
                  <button type="button" aria-current={s.key === selected ? 'true' : undefined} onClick={() => pick(s.key)}>
                    {s.label}{rows[s.key]?.value.hidden && <small>hidden</small>}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </aside>
      <SectionEditor key={section.key} section={section} page={section.page ?? group.page} row={rows[section.key]} act={act} canEdit={canEdit} dirty={dirty}
        onSaved={(row) => setRows((all) => ({ ...all, [row.key]: row }))} />
    </section>
  )
}

function SectionEditor({ section, page, row, act, canEdit, dirty, onSaved }) {
  const { key, label, fields, hide, start } = section
  const saved = { ...defaults[key], ...row?.value }
  const [first] = useState(() => start?.(saved)) // something to add once (the Arab League event), saved with the next Save
  const [draft, setDraft] = useState(first ?? saved)
  const [changed, setChanged] = useState(!!first)
  const [busy, setBusy] = useState(false)
  const uploaded = useRef([]) // new files not saved yet, removed again when the changes are dropped

  useEffect(() => { dirty.current = changed || busy }, [dirty, changed, busy])
  useEffect(() => {
    const warn = (e) => { if (dirty.current) e.preventDefault() }
    window.addEventListener('beforeunload', warn)
    return () => {
      window.removeEventListener('beforeunload', warn)
      dirty.current = false
      removePhotos(uploaded.current)
      uploaded.current = []
    }
  }, [dirty])

  const change = (next) => {
    setDraft(next)
    setChanged(true)
  }
  const upload = async (files) => {
    setBusy(true)
    const paths = []
    await act(async () => {
      for (const f of files) {
        const path = await uploadPhoto(`site/${key}`, f)
        uploaded.current.push(path)
        paths.push(path)
      }
    }, null)
    setBusy(false)
    return paths // the ones that worked, if a later one failed
  }
  const undo = () => {
    removePhotos(uploaded.current)
    uploaded.current = []
    setDraft(saved)
    setChanged(false)
  }

  async function onSubmit(e) {
    e.preventDefault()
    setBusy(true)
    await act(async () => {
      const value = clean(fields, draft)
      const next = { key, value, updated_at: new Date().toISOString() }
      // updating only the version we loaded keeps two admins from silently overwriting each other
      const data = await q(row
        ? db.from('page_content').update(next).eq('key', key).eq('updated_at', row.updated_at).select()
        : db.from('page_content').insert(next).select())
      if (!data.length) throw new Error('Not saved: this section was changed somewhere else. Copy your text, reload the page and try again.')
      const kept = new Set(photosIn(fields, value))
      removePhotos([...photosIn(fields, saved), ...uploaded.current].filter((p) => !kept.has(p)))
      uploaded.current = []
      onSaved(data[0])
      setDraft({ ...saved, ...value })
      setChanged(false)
    }, 'Saved. It is live on the site now')
    setBusy(false)
  }

  return (
    <form className="mgr-edit" onSubmit={onSubmit}>
      <div className="mgr__bar mgr-savebar">
        <h1>{label}</h1>
        {hide && (
          <label className="mgr__toggle">
            <input type="checkbox" disabled={busy || !canEdit} checked={!draft.hidden} onChange={(e) => change({ ...draft, hidden: !e.target.checked })} />
            {draft.hidden ? 'Hidden' : 'Shown on site'}
          </label>
        )}
        <a className="mgr__link" href={page} target="_blank" rel="noreferrer">View on site ↗</a>
        {canEdit && <span className="mgr-savebar__actions" data-idle={!changed && !busy}>
          {changed && <Button type="button" variant="outline" disabled={busy} onClick={undo}>Undo</Button>}
          <Button type="submit" disabled={busy || !changed}>{busy ? 'Please wait...' : changed ? 'Save' : 'Saved'}</Button>
        </span>}
      </div>
      {/* locked while uploading or saving, so nothing typed meanwhile gets lost */}
      {first && changed && <p className="mgr-moved">The Arab League event was added to the top of this list. Press <b>Save</b> to keep it here, then you can edit it like any other event.</p>}
      <fieldset className={canEdit ? undefined : 'mgr__lock'} disabled={busy || !canEdit} aria-label={label}>
        <Fields fields={fields} value={draft} onChange={change} upload={upload} />
      </fieldset>
    </form>
  )
}

function Fields({ fields, value, onChange, upload }) {
  const set = (name, v) => onChange({ ...value, [name]: v })
  return (
    <div className="mgr__grid">
      {fields.map((f) => {
        const v = value[f.name] ?? (isArray(f) ? [] : '')
        const hint = f.hint && <small>{f.hint}</small>
        const common = { value: v, required: f.required, onChange: (e) => set(f.name, e.target.value) }
        if (f.type === 'list') return <List key={f.name} field={f} items={v} onChange={(x) => set(f.name, x)} upload={upload} />
        if (f.type === 'photos') return <Photos key={f.name} field={f} list={v} upload={upload} onChange={(x) => set(f.name, x)} />
        if (f.type === 'photo') return <Photos key={f.name} field={f} list={v ? [v] : []} upload={upload} onChange={(x) => set(f.name, x[0] ?? '')} />
        if (f.type === 'area') return <label key={f.name} className="mgr__wide">{f.label}{hint}<textarea rows={f.rows ?? 3} {...common} /></label>
        if (f.type === 'lines') {
          return (
            <label key={f.name} className="mgr__wide">{f.label}{hint}
              <textarea rows={f.rows ?? 4} {...common} value={v.join('\n')} onChange={(e) => set(f.name, e.target.value ? e.target.value.split('\n') : [])} />
            </label>
          )
        }
        if (f.type === 'select') return <label key={f.name}>{f.label}{hint}<select {...common}>{f.options.map((o) => <option key={o}>{o}</option>)}</select></label>
        return (
          <label key={f.name}>{f.label}{hint}
            <input type={f.type} {...common}
              {...(f.type === 'number' && { min: 0 })}
              {...(f.type === 'tel' && { pattern: '\\+?[0-9 ]{8,20}', title: 'Numbers only, with the country code' })} />
          </label>
        )
      })}
    </div>
  )
}

function List({ field, items, onChange, upload }) {
  const { label, one, fields, hint, max } = field
  const list = useRef(null)
  const added = useRef(false)
  // open the item that was just added and put the cursor in it
  useEffect(() => {
    if (!added.current) return
    added.current = false
    const item = [...list.current.querySelectorAll(':scope > details')].at(-1)
    item.open = true
    item.querySelector('input, textarea')?.focus()
  }, [items.length])

  const name = (x, i) => String(x[fields[0].name] ?? '').replace('\n', ' ').trim() || `${one} ${i + 1}`
  const move = (i, by) => {
    const next = [...items]
    next.splice(i + by, 0, next.splice(i, 1)[0])
    onChange(next)
    for (const d of list.current.querySelectorAll(':scope > details')) d.open = false
  }
  const remove = (i) => {
    if (!confirm(`Delete "${name(items[i], i)}"?`)) return
    onChange(items.filter((_, j) => j !== i))
    for (const d of list.current.querySelectorAll(':scope > details')) d.open = false
  }
  return (
    <div ref={list} className="mgr__wide mgr-list" role="group" aria-label={label}>
      <b>{label}</b>{hint && <small>{hint}</small>}
      {items.length === 0 && <p className="mgr__muted">Nothing here yet.</p>}
      {items.map((x, i) => (
        // a required field inside a closed item can't show its error, so open the item first
        <details key={i} className="mgr-item" onInvalidCapture={(e) => { e.currentTarget.open = true }}>
          <summary>{name(x, i)}</summary>
          <Fields fields={fields} value={x} upload={upload} onChange={(v) => onChange(items.map((y, j) => (j === i ? v : y)))} />
          <div className="mgr-row">
            <button type="button" className="mgr__link" disabled={i === 0} onClick={() => move(i, -1)}>Move up</button>
            <button type="button" className="mgr__link" disabled={i === items.length - 1} onClick={() => move(i, 1)}>Move down</button>
            <button type="button" className="mgr__danger" onClick={() => remove(i)}>Delete</button>
          </div>
        </details>
      ))}
      {(!max || items.length < max) && (
        <Button type="button" variant="outline" onClick={() => { added.current = true; onChange([...items, blank(fields)]) }}>+ Add {one.toLowerCase()}</Button>
      )}
    </div>
  )
}

function Photos({ field, list, onChange, upload }) {
  const many = field.type === 'photos'
  const pick = async (e) => {
    const files = [...e.target.files].slice(0, field.max ? field.max - list.length : undefined)
    e.target.value = ''
    const paths = files.length ? await upload(files) : []
    if (paths.length) onChange(many ? [...list, ...paths] : paths)
  }
  // a new photo in the same place: the order stays as it is
  const swap = async (e, i) => {
    const file = e.target.files[0]
    e.target.value = ''
    const [path] = file ? await upload([file]) : []
    if (path) onChange(list.map((x, j) => (j === i ? path : x)))
  }
  return (
    <div className="mgr__wide" role="group" aria-label={field.label}>
      <b>{field.label}</b>{field.hint && <small> {field.hint}</small>}
      <div className="mgr-photos">
        {list.map((p, i) => (
          <figure key={i}>
            <img src={photo(p)} alt="" />
            <figcaption>
              {many && (i === 0 ? 'First' : <button type="button" className="mgr__link" onClick={() => onChange([p, ...list.filter((_, j) => j !== i)])}>Make first</button>)}
              <label className="mgr__link mgr-photos__swap">Replace<input type="file" accept={photoTypes} onChange={(e) => swap(e, i)} /></label>
              {(many || !field.required) && <button type="button" className="mgr__danger" onClick={() => onChange(list.filter((_, j) => j !== i))}>Remove</button>}
            </figcaption>
          </figure>
        ))}
        {!(field.max && list.length >= field.max) && (
          <label className="mgr-photos__add">{many ? '+ Add photos' : list.length ? 'Replace photo' : '+ Add photo'}<input type="file" multiple={many} accept={photoTypes} onChange={pick} /></label>
        )}
      </div>
    </div>
  )
}
