import { useEffect, useRef, useState } from 'react'
import { useContent } from '../lib/content'

// counts from 0 to `to` once, the first time it scrolls into view
export function CountUp({ to, suffix = '', duration = 1600 }) {
  const ref = useRef(null)
  const [n, setN] = useState(typeof window === 'undefined' ? to : 0) // the html made by the build has the real number

  useEffect(() => {
    const el = ref.current
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setN(to)
      return
    }
    let raf = 0
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      io.disconnect()
      const start = performance.now()
      const step = (now) => {
        const t = Math.min(Math.max((now - start) / duration, 0), 1)
        setN(Math.round(to * (1 - Math.pow(1 - t, 3)))) // ease-out
        if (t < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    }, { threshold: 0.5 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [to, duration])

  // the animated number is hidden from screen readers, which get the final value straight away
  return (
    <>
      <span ref={ref} className="iv-numbers__value" dir="ltr" aria-hidden="true">{n.toLocaleString('en')}{suffix}</span>
      <span className="iv-sr" dir="ltr">{to.toLocaleString('en')}{suffix}</span>
    </>
  )
}

export function Numbers() {
  const c = useContent('numbers')
  if (c.hidden || !c.items.length) return null
  return (
    <section className="iv-numbers" id="numbers">
      <ul className="iv-numbers__grid">
        {c.items.map(({ label, ...n }, i) => (
          <li key={i}>
            <CountUp {...n} />
            <span className="caption">{label}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
