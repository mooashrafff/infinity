import { Suspense, use, useEffect, useRef, useState } from 'react'
import { Headline } from './Headline'
import { Popup } from './Popup'
import { photo, tripsPromise } from '../lib/api'
import { useContent } from '../lib/content'
import { tr } from '../lib/lang'

// the gallery photos, then the photos of the trips on the site. Trips that can't load are just left out
let tripPhotos
const tripPhotosPromise = () => (tripPhotos ??= tripsPromise().then((trips) => trips.flatMap((t) => t.images), () => []))

export function Barrel() {
  const c = useContent('gallery')
  if (c.hidden || !c.photos.length) return null
  return (
    <section className="iv-barrel" id="gallery">
      <Headline as="h2" size="l">{c.title}<span className="iv-dot">.</span></Headline>
      <Suspense fallback={<div className="iv-barrel__view" />}><Ring own={c.photos.map(photo)} title={c.title} /></Suspense>
      <p className="iv-barrel__hint">{tr('Drag to spin. Tap a photo to see it bigger.')}</p>
    </section>
  )
}

function Ring({ own, title }) {
  const trips = use(tripPhotosPromise())
  const photos = [...new Set([...own, ...trips])].slice(0, 16)
  const total = photos.length * Math.ceil(10 / photos.length) // repeat a short list until it fills the ring
  const step = 360 / total
  const radius = 0.54 / Math.tan(Math.PI / total) // in photo widths
  const view = useRef(null)
  const ring = useRef(null)
  const [open, setOpen] = useState(null)

  useEffect(() => {
    const el = view.current
    const turning = ring.current // kept here: the ref is already empty in the last frame after leaving the page
    const panels = [...turning.children]
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const s = { angle: 0, speed: 0, goal: null, hover: false, drag: null }
    let frame = 0
    let last = 0

    const draw = (now) => {
      const dt = Math.min(now - last, 50) / 1000
      last = now
      if (s.goal !== null) {
        s.angle += (s.goal - s.angle) * Math.min(1, dt * 8)
      } else if (!s.drag) {
        const rest = still || s.hover ? 0 : -9 // degrees a second
        s.speed += (rest - s.speed) * Math.min(1, dt * 2.5)
        s.angle += s.speed * dt
      }
      turning.style.transform = `translateZ(calc(var(--w) * var(--r) * -1)) rotateY(${s.angle}deg)`
      panels.forEach((p, i) => { // photos fade out at the sides, so the back ones don't show through the gaps
        const facing = Math.cos((s.angle + i * step) * Math.PI / 180)
        p.style.opacity = Math.max(0, Math.min(1, facing * 4)).toFixed(2)
      })
      frame = requestAnimationFrame(draw)
    }
    const seen = new IntersectionObserver(([e]) => { // no work while it is off the screen
      cancelAnimationFrame(frame)
      if (e.isIntersecting) { last = performance.now(); frame = requestAnimationFrame(draw) }
    })
    seen.observe(el)

    const off = new AbortController()
    const on = (type, fn) => el.addEventListener(type, fn, { signal: off.signal })
    on('pointerenter', (e) => { s.hover = e.pointerType === 'mouse' })
    on('pointerleave', () => { s.hover = false })
    on('pointerdown', (e) => {
      if (e.button) return
      s.goal = null
      s.speed = 0
      s.drag = { x: e.clientX, from: e.clientX, time: e.timeStamp, moved: false }
    })
    on('pointermove', (e) => {
      const d = s.drag
      if (!d) return
      if (!d.moved && Math.abs(e.clientX - d.from) < 6) return
      if (!d.moved) { d.moved = true; el.setPointerCapture(e.pointerId) } // captured: letting go no longer counts as a tap on a photo
      const turn = (e.clientX - d.x) / (panels[0].offsetWidth * radius) * 180 / Math.PI // the front photo follows the finger
      s.angle += turn
      s.speed = Math.max(-240, Math.min(240, turn / Math.max(e.timeStamp - d.time, 8) * 1000))
      d.x = e.clientX
      d.time = e.timeStamp
    })
    const release = () => { s.drag = null }
    on('pointerup', release)
    on('pointercancel', release)
    on('focusin', (e) => { // keyboard: bring the photo to the front
      if (!e.target.matches(':focus-visible')) return
      const to = -panels.indexOf(e.target) * step
      s.goal = to + Math.round((s.angle - to) / 360) * 360
    })
    on('focusout', () => { s.goal = null })
    return () => { off.abort(); seen.disconnect(); cancelAnimationFrame(frame) }
  }, [step, radius])

  return (
    <>
      <div className="iv-barrel__view" ref={view} dir="ltr">
        <div className="iv-barrel__ring" ref={ring} style={{ '--r': radius }}>
          {Array.from({ length: total }, (_, i) => {
            const again = i >= photos.length
            const src = photos[i % photos.length]
            return (
              <button key={i} type="button" style={{ '--a': `${i * step}deg` }} onClick={() => setOpen(src)}
                tabIndex={again ? -1 : 0} aria-hidden={again || undefined} aria-label={tr('Open photo {n}', { n: i % photos.length + 1 })}>
                <img src={src} alt="" loading="lazy" draggable="false" />
              </button>
            )
          })}
        </div>
      </div>
      {open && <Popup title="barrel-photo" className="iv-barrel__pop" onClose={() => setOpen(null)}><img id="barrel-photo" src={open} alt={title} /></Popup>}
    </>
  )
}
