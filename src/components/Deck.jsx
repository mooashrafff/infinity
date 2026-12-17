import { useRef, useState, useSyncExternalStore } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { isAr, tr } from '../lib/lang'

const query = () => window.matchMedia('(max-width: 640px)')
const onQuery = (cb) => { const q = query(); q.addEventListener('change', cb); return () => q.removeEventListener('change', cb) }
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// The cards of "Our work". Phones: a stack, throw the front card left or right (or use the arrows) and it goes to the back.
// Bigger screens: a normal grid, everything here is switched off.
export function Deck({ cards }) {
  const phone = useSyncExternalStore(onQuery, () => query().matches, () => false)
  const [top, setTop] = useState(0)
  const [out, setOut] = useState(0) // the side the front card is flying to
  const drag = useRef(null)
  const n = cards.length
  const front = top % n
  const stack = phone && n > 1

  const go = (step, side) => {
    if (out) return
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
      <ul className="iv-work__grid">
        {cards.map((card, i) => {
          const back = (i - front + n) % n
          const held = stack && back === 0
          return (
            <li key={i} className="iv-reveal" data-back={Math.min(back, 3)} data-out={held && out ? out : undefined} inert={stack && back > 0}
              onDragStart={stack ? (e) => e.preventDefault() : undefined} onClickCapture={stack ? click : undefined}
              onPointerDown={held ? down : undefined} onPointerMove={held ? move : undefined} onPointerUp={held ? up : undefined} onPointerCancel={held ? up : undefined}>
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
