import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowUpRight, ChevronDown, ChevronUp } from 'lucide-react'
import { Headline } from '../components/Headline'
import { Button } from '../components/Button'
import { BrandCollage } from '../components/BrandCollage'
import { JourneyBus } from '../components/JourneyBus'
import { JourneyScene } from '../components/JourneyScenes'
import { photo } from '../lib/api'
import { useContent } from '../lib/content'
import { isAr, tr } from '../lib/lang'
import { buildRoad, busAt } from '../lib/road'
import { servicePages } from '../data/links'

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const eye = () => window.innerHeight * 0.8 // the bus drives at about this height of the screen

// The story as a road: every stop is a landscape standing on the road, and the bus follows the scroll from stop to stop.
// Without JavaScript (and for Google) everything is simply visible, only the road and the bus are missing.
export default function JourneyPage() {
  const c = useContent('journey')
  const root = useRef(null), path = useRef(null), bus = useRef(null), rail = useRef(null), plan = useRef(null)
  const [road, setRoad] = useState(null)
  const [now, setNow] = useState(0)
  const names = [tr('Start'), ...c.stops.map((s) => s.name), '2026']

  // measure the stops and draw the road through them, again whenever the page changes size
  useEffect(() => {
    const el = root.current
    const measure = () => {
      const rows = [...el.querySelectorAll('[data-stop]')]
      const width = buildRoad(el.clientWidth, [0, 1], isAr).road
      const next = { ...buildRoad(el.clientWidth, rows.map((r) => r.offsetTop + r.offsetHeight - width / 2 - 8), isAr), rows, W: el.clientWidth, H: el.offsetHeight }
      plan.current = next
      setRoad((old) => (old?.d === next.d && old.H === next.H ? old : next))
    }
    measure()
    const size = new ResizeObserver(measure)
    size.observe(el)
    return () => size.disconnect()
  }, [])

  // drive
  useEffect(() => {
    if (!road) return
    const { stops, rows, phone } = road
    const calm = still()
    const size = phone ? 136 : Math.min(250, Math.max(190, road.W * 0.165))
    let at = null, side = null, frame = 0, before = 0, shown = -1

    const draw = (time) => {
      const dt = Math.min(50, time - before || 16)
      before = time
      const top = root.current.getBoundingClientRect().top
      const focus = eye() - top
      let goal = busAt(stops, focus)
      if (calm) goal = stops.findLast((s) => goal >= s.s - 1)?.s ?? stops[0].s // no driving, the bus is simply at the stop
      const first = at === null
      const behind = phone ? 160 : 320 // however fast the scrolling is, the bus stays on the screen
      at = first || calm ? goal : Math.min(goal + 110, Math.max(goal - behind, at + (goal - at) * (1 - Math.exp(-dt / 150))))
      if (Math.abs(goal - at) < 0.4) at = goal

      const p = path.current.getPointAtLength(at), q = path.current.getPointAtLength(at + 2)
      const angle = Math.atan2(q.y - p.y, q.x - p.x)
      const want = Math.cos(angle) >= -0.001 ? 1 : -1 // driving left, the bus is turned over so its wheels stay on the road
      side = first || calm ? want : side + Math.sign(want - side) * Math.min(Math.abs(want - side), dt / 110)
      const big = phone ? 1.25 : 1.45
      const scale = big - (big - 1) * Math.min(1, Math.max(0, (at - stops[0].s) / (stops[0].rowEnd - stops[0].s)))
      const b = bus.current
      b.style.width = `${size}px`
      b.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${angle}rad) scale(${scale}, ${scale * side}) translate(-50%, ${36 * Math.abs(Math.sin(angle)) - 90}%)` // on the way down it drives in the middle of the road
      b.style.setProperty('--turn', `${(at / (size * 0.07)) % (Math.PI * 2)}rad`)
      b.classList.toggle('is-left', side < 0)
      b.classList.toggle('is-moving', Math.abs(goal - at) > 1)

      // what is in view comes alive
      const vh = window.innerHeight
      rows.forEach((r, i) => {
        const y = stops[i].y
        if (focus > y - r.offsetHeight + vh * 0.12) r.dataset.on = ''
        if (focus > y - 190) r.dataset.sign = ''
        r.toggleAttribute('data-near', y + top > -80 && y + top - r.offsetHeight < vh)
      })
      let i = stops.length - 1
      while (i > 0 && at < stops[i].s - 60) i--
      const left = stops[i + 1] ? Math.max(0, Math.min(1, (at - stops[i].s) / (stops[i + 1].s - stops[i].s))) : 0
      rail.current.style.setProperty('--p', (i + left) / (stops.length - 1))
      rail.current.toggleAttribute('data-on', focus > stops[0].y + 120 && top + road.H > vh * 0.8)
      if (i !== shown) { shown = i; setNow(i) }

      frame = at !== goal || side !== want ? requestAnimationFrame(draw) : 0
    }
    const wake = () => { if (!frame) { before = performance.now(); frame = requestAnimationFrame(draw) } }
    root.current.classList.add('is-live')
    draw(performance.now())
    window.addEventListener('scroll', wake, { passive: true })
    window.addEventListener('resize', wake)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', wake)
      window.removeEventListener('resize', wake)
    }
  }, [road])

  const go = useCallback((i) => {
    const s = plan.current?.stops[i]
    if (!s) return
    const top = root.current.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: i ? top + s.y + 30 - eye() : 0, behavior: still() ? 'auto' : 'smooth' })
  }, [])

  const line = road && { x: road.stops[1].x + road.stops[1].dir * (road.phone ? 84 : 142), y: road.stops[1].y, w: road.road }

  return (
    <>
      <div className="iv-j" ref={root} style={road ? { '--road': `${road.road}px` } : undefined}>
        <section className="iv-j__hero" data-stop="" style={{ '--sky': '#4949ea' }}>
          <div className="iv-j__intro">
            <p className="iv-j__kicker">{c.kicker}</p>
            <Headline size="xl" tone="white">{c.title}</Headline>
            <p className="body-l">{c.text}</p>
            <Button variant="highlight" onClick={() => go(1)}>{c.button}<ArrowDown size={20} strokeWidth={2.5} aria-hidden="true" /></Button>
          </div>
          <div className="iv-j__land"><JourneyScene name="cairo" /></div>
        </section>

        {c.stops.map(({ scene, name, title, text, photos = [] }, i) => (
          <section key={i} className={`iv-j__stop${i % 2 ? '' : ' iv-j__stop--back'}`} data-stop="" data-sky={Math.min(i, 7)} aria-labelledby={`stop-${i + 1}`}>
            <div className="iv-j__text">
              <p className="iv-j__kicker">{tr('Stop {n}', { n: String(i + 1).padStart(2, '0') })}</p>
              <h2 id={`stop-${i + 1}`}>{name}</h2>
              <p className="iv-j__lead">{title}</p>
              <p>{text}</p>
            </div>
            {photos.length > 0 && (
              <div className={`iv-j__photos${photos.length > 1 ? ' iv-j__photos--two' : ''}`}>
                {photos.slice(0, 2).map((src, n) => <img key={src} src={photo(src)} alt={n ? '' : `${name}: ${title}`} loading="lazy" />)}
              </div>
            )}
            <div className="iv-j__land"><JourneyScene name={scene} /></div>
            <p className="iv-j__sign" aria-hidden="true"><span><small>{i ? tr('Stop {n}', { n: String(i + 1).padStart(2, '0') }) : c.start}</small><b>{name}</b></span></p>
          </section>
        ))}

        <section className={`iv-j__stop iv-j__stop--last${c.stops.length % 2 ? '' : ' iv-j__stop--back'}`} data-stop="" data-sky="end" aria-labelledby="stop-2026">
          <div className="iv-j__text">
            <p className="iv-j__kicker">2026</p>
            <h2 id="stop-2026">{c.now_title}</h2>
            <p className="iv-j__lead">{c.now_lead}</p>
            <p>{c.now_text}</p>
          </div>
          <ul className="iv-j__pillars">
            {c.pillars.slice(0, 3).map(({ photo: src, title, body }, i) => (
              <li key={i}>
                <Link to={servicePages[i]}>
                  {src ? <img src={photo(src)} alt="" loading="lazy" /> : <BrandCollage />}
                  <h3>{title}<ArrowUpRight size={22} strokeWidth={2.5} aria-hidden="true" /></h3>
                  <p>{body}</p>
                </Link>
              </li>
            ))}
          </ul>
          <div className="iv-j__land"><JourneyScene name="city" /></div>
          <p className="iv-j__sign iv-j__sign--big" aria-hidden="true"><span><b>2026</b><small>{c.now_sign}</small></span></p>
        </section>

        {road && (
          <svg className="iv-j__road" width={road.W} height={road.H} aria-hidden="true">
            <path d={road.d} stroke="var(--black)" strokeWidth={road.road + 8} />
            <path ref={path} d={road.d} stroke="#26262c" strokeWidth={road.road} />
            <path d={road.d} stroke="var(--white)" strokeWidth={road.road - 10} />
            <path d={road.d} stroke="#26262c" strokeWidth={road.road - (road.phone ? 14 : 16)} />
            <path d={road.d} stroke="var(--white)" strokeWidth={road.phone ? 3 : 5} strokeDasharray={road.phone ? '18 16' : '34 28'} />
            <g transform={`translate(${line.x - 9} ${line.y - line.w / 2})`}><rect width="18" height={line.w} fill="var(--black)" />{Array.from({ length: 6 }, (_, i) => <rect key={i} x={(i % 2) * 9} y={i * (line.w / 6)} width="9" height={line.w / 6} fill="var(--white)" />)}</g>
          </svg>
        )}
        {road && <div className="iv-j__bus" ref={bus}><JourneyBus /></div>}
      </div>

      <section className="iv-j__end">
        <Headline as="h2" size="xl">{c.end_title}</Headline>
        <p className="body-l">{c.end_text}</p>
        <Button href="/">{c.end_button}</Button>
      </section>

      <nav className="iv-j__rail" ref={rail} aria-label={tr('Journey progress')}>
        <button type="button" className="iv-j__step" aria-label={tr('Previous stop')} disabled={now < 1} onClick={() => go(now - 1)}><ChevronUp size={22} strokeWidth={2.5} aria-hidden="true" /></button>
        <p aria-live="polite"><b>{names[now]}</b><span dir="ltr">{now} / {names.length - 1}</span></p>
        <ol>
          {names.map((n, i) => <li key={i}><button type="button" aria-current={now === i ? 'step' : undefined} data-done={i <= now || undefined} onClick={() => go(i)}><span>{n}</span></button></li>)}
        </ol>
        <button type="button" className="iv-j__step" aria-label={tr('Next stop')} disabled={now >= names.length - 1} onClick={() => go(now + 1)}><ChevronDown size={22} strokeWidth={2.5} aria-hidden="true" /></button>
      </nav>
    </>
  )
}
