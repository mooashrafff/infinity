import { useRef, useState, useSyncExternalStore } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { isAr, tr } from '../lib/lang'

const query = () => window.matchMedia('(max-width: 640px)')
const onQuery = (cb) => { const q = query(); q.addEventListener('change', cb); return () => q.removeEventListener('change', cb) }
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// The cards of "Our work". Phones: a row to swipe through, the next card peeks in at the side.
// Bigger screens: one row of panels, always the same height. One is open, the mouse (or a tap, or the keyboard) opens another.
// At most SHOWN are in the row, the arrows bring in the rest.
const SHOWN = 5
export function Deck({ cards }) {
  const phone = useSyncExternalStore(onQuery, () => query().matches, () => false)
  const [top, setTop] = useState(0)
  const [out, setOut] = useState(0) // the side the front card is flying to
  const [first, setFirst] = useState(0) // the first panel in the row
  const drag = useRef(null)
  const closed = useRef(false) // this click or tap started on a closed panel
  const strip = useRef(null)
  const n = cards.length
  const front = top % n
  const stack = false // phones swipe through a row now (the old stack of cards is kept below, switched off)
  // phones: the counter follows the swiping, the arrows scroll the row
  const width = () => strip.current.firstElementChild.offsetWidth + 12
  const swiped = () => { if (phone) setTop(Math.min(n - 1, Math.round(Math.abs(strip.current.scrollLeft) / width()))) }

  const go = (step, side) => {
    if (out) return
    if (phone) {
      const next = (front + step + n) % n
      strip.current.scrollTo({ left: (isAr ? -1 : 1) * next * width(), behavior: still() ? 'auto' : 'smooth' })
      return
    }
    if (!phone) {
      const next = (front + step + n) % n
      setTop(next)
      setFirst((f) => Math.min(Math.max(f, next - SHOWN + 1), next))
      return
    }
    const turn = () => { setTop((t) => (t + step + n) % n); setOut(0) }
    if (still()) return turn()
    setOut(side)
    setTimeout(turn, 260)
  }
  const down = (e) => { if (!out && e.isPrimary) drag.current = { x: e.clientX, dx: 0, moved: false } }
  const move = (e) => {
    const d = drag.current
    if (!d || d.done) return
    d.dx = e.clientX - d.x
    if (!d.moved && Math.abs(d.dx) < 8) return
    if (!d.moved) { d.moved = true; e.currentTarget.setPointerCapture(e.pointerId); e.currentTarget.classList.add('is-held') }
    e.currentTarget.style.setProperty('--x', `${d.dx}px`)
  }
  const up = (e) => {
    const d = drag.current
    if (!d || d.done) return
    d.done = true
    e.currentTarget.classList.remove('is-held')
    e.currentTarget.style.removeProperty('--x')
    if (d.moved && e.type === 'pointerup' && Math.abs(d.dx) > 60) go(1, Math.sign(d.dx))
  }
  // letting go of a thrown card must not open it
  const click = (e) => { if (drag.current?.moved) { e.preventDefault(); e.stopPropagation() } drag.current = null }

  return (
    <>
      <ul className="iv-work__grid" ref={strip} onScroll={phone ? swiped : undefined}>
        {cards.map((card, i) => {
          const back = (i - front + n) % n
          const held = stack && back === 0
          const far = !phone && (i < first || i >= first + SHOWN)
          const row = !phone && {
            onPointerEnter: (e) => e.pointerType === 'mouse' && setTop(i),
            onPointerDown: () => { closed.current = i !== front },
            onFocus: () => setTop(i),
            onClickCapture: (e) => { if (closed.current) { e.preventDefault(); e.stopPropagation(); setTop(i) } closed.current = false },
          }
          return (
            <li key={i} className="iv-reveal" data-back={Math.min(back, 3)} data-out={held && out ? out : undefined} data-open={!phone && i === front ? '' : undefined} data-far={far ? '' : undefined} inert={(stack && back > 0) || far}
              onDragStart={stack ? (e) => e.preventDefault() : undefined} onClickCapture={stack ? click : undefined}
              onPointerDown={held ? down : undefined} onPointerMove={held ? move : undefined} onPointerUp={held ? up : undefined} onPointerCancel={held ? up : undefined} {...row}>
              {card}
            </li>
          )
        })}
      </ul>
      {n > 1 && (
        <div className="iv-work__nav">
          <button type="button" aria-label={tr('Previous project')} onClick={() => go(-1, isAr ? -1 : 1)}><ArrowLeft size={22} strokeWidth={2.25} aria-hidden="true" /></button>
          <p aria-live="polite" dir="ltr">{front + 1} / {n}</p>
          <button type="button" aria-label={tr('Next project')} onClick={() => go(1, isAr ? 1 : -1)}><ArrowRight size={22} strokeWidth={2.25} aria-hidden="true" /></button>
        </div>
      )}
    </>
  )
}
