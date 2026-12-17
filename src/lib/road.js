// The road of "Our Journey": one horizontal row per stop, joined by curves at the edges, like a snake going down the page.
// ys: the height of every row. Returns the svg path, and for every stop where it is along the road (in px from the start).
export function buildRoad(W, ys, mirror) {
  const phone = W <= 760
  const road = phone ? 50 : Math.min(96, Math.max(72, W * 0.062))
  const edge = phone ? 40 : Math.min(150, Math.max(84, W * 0.085)) // how far the curves stay from the side of the page
  const rail = phone ? 0 : 60 // room for the progress dots
  const bend = phone ? 46 : 180
  const X = (x) => Math.round((mirror ? W - x : x) * 10) / 10 // Arabic starts from the other side

  let x = -120
  let length = 0
  let d = `M${X(x)} ${ys[0]}`
  const stops = ys.map((y, i) => {
    const dir = i % 2 ? -1 : 1
    const last = i === ys.length - 1
    const at = W * (i === 0 ? (phone ? 0.5 : 0.68) : phone ? 0.4 : 0.42)
    const stopX = dir > 0 ? at : W - at
    const stop = { y, x: X(stopX), s: length + Math.abs(stopX - x), rowStart: length, dir: mirror ? -dir : dir }
    const r = last ? 0 : Math.min(bend, (ys[i + 1] - y) / 2)
    const side = dir > 0 ? W - edge - rail : edge
    const end = last ? (dir > 0 ? W + 160 : -160) : side - dir * r
    d += `H${X(end)}`
    length += Math.abs(end - x)
    stop.rowEnd = length
    if (!last) {
      const down = ys[i + 1]
      const sweep = (dir > 0) !== mirror ? 1 : 0
      d += `A${r} ${r} 0 0 ${sweep} ${X(side)} ${y + r}V${down - r}A${r} ${r} 0 0 ${sweep} ${X(end)} ${down}`
      length += Math.PI * r + (down - y - 2 * r)
    }
    x = end
    return stop
  })
  return { d, stops, road, phone }
}

const HOLD = 90 // the bus waits this much scrolling at every stop

// how far along the road the bus should be when the reader's eye is at height `focus`
export function busAt(stops, focus) {
  let i = stops.length - 1
  while (i > 0 && focus < stops[i].y) i--
  const a = stops[i], b = stops[i + 1]
  const from = a.y + (i ? HOLD : 10)
  if (!b || focus <= from) return a.s
  const room = b.y - from
  const leave = Math.min(room * 0.3, 190), arrive = Math.min(room * 0.3, 170)
  const p = focus - from
  if (p < leave) return a.s + (a.rowEnd - a.s) * (p / leave)
  if (p < room - arrive) return a.rowEnd + (b.rowStart - a.rowEnd) * ((p - leave) / (room - arrive - leave))
  return b.rowStart + (b.s - b.rowStart) * ((p - room + arrive) / arrive)
}
