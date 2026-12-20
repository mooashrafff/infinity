import { useCallback, useEffect, useState } from 'react'
import { Button } from '../components/Button'
import { ar } from '../data/ar'
import { arabic } from '../lib/lang'
import { autoArabic, loadTexts, saveTexts } from './arabic'

// The Arabic tab: one page_content row ("arabic") with { English text: Arabic text }, only what differs from src/data/ar.js
export function ArabicEditor({ act, canEdit, dirty }) {
  const [row, setRow] = useState(null) // undefined = nothing saved yet
  const [list, setList] = useState([])
  const [draft, setDraft] = useState({})
  const [changed, setChanged] = useState(false)
  const [busy, setBusy] = useState(false)
  const [find, setFind] = useState('')

  const [translating, setTranslating] = useState(0)

  const load = useCallback(async () => {
    const { row, all, none } = await loadTexts()
    setRow(row)
    setDraft(row?.value.texts ?? {})
    // what has no Arabic yet comes first
    setList([{ name: 'Not translated yet', texts: none, first: true }, ...all.map((g) => ({ ...g, texts: g.texts.filter((t) => !none.includes(t)) })).filter((g) => g.texts.length)])
    return none.length
  }, [])
  // what is still missing is translated straight away; the page is locked meanwhile, so nothing typed gets lost
  const translate = useCallback(async (count) => {
    if (!count) return
    setTranslating(count)
    await act(async () => { try { await autoArabic() } finally { await load() } }, null)
    setTranslating(0)
  }, [act, load])
  useEffect(() => { act(load, null).then((count) => canEdit && translate(count)) }, [act, load, translate, canEdit])

  useEffect(() => { dirty.current = changed || busy }, [dirty, changed, busy])
  useEffect(() => {
    const warn = (e) => { if (dirty.current) e.preventDefault() }
    window.addEventListener('beforeunload', warn)
    return () => {
      window.removeEventListener('beforeunload', warn)
      dirty.current = false
    }
  }, [dirty])

  if (row === null) return <p>Loading texts...</p>

  async function onSubmit(e) {
    e.preventDefault()
    setBusy(true)
    await act(async () => {
      const texts = Object.fromEntries(Object.entries(draft).map(([k, v]) => [k, v.trim()]).filter(([k, v]) => v && v !== arabic(k, ar)))
      const saved = await saveTexts(row, texts)
      if (!saved) throw new Error('Not saved: the Arabic texts were changed somewhere else. Copy your text, reload the page and try again.')
      setRow(saved)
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
      <fieldset disabled={busy || translating > 0} aria-label="Arabic texts">
        <p className="mgr__muted">The Arabic for every text on the site. New English texts are translated by themselves a few seconds after you save them. You can change any Arabic text here: yours always wins.</p>
        {translating > 0 && <p className="mgr-dur__todo mgr-sold" role="status">Translating {translating === 1 ? '1 new text' : `${translating} new texts`}... this can take a minute.</p>}
        {canEdit && !translating && !word && list[0]?.texts.length > 0 && <p><Button type="button" disabled={changed} onClick={() => translate(list[0].texts.length)}>Translate them now</Button></p>}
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
