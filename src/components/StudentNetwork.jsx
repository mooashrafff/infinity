// The picture on top of Marketing Services: a brand in the middle, and students passing it on to each other.
const skin = ['#f0c3a0', '#c98f6b', '#a86d4b']

// x, y, size, skin, shirt, hair, and what the student sends on
const students = [
  { x: 300, y: 86, r: 58, s: 1, shirt: 'var(--lime)', hair: 'scarf', cloth: 'var(--white)', says: 'heart' },
  { x: 492, y: 160, r: 66, s: 0, shirt: 'var(--white)', hair: 'short' },
  { x: 520, y: 358, r: 54, s: 2, shirt: 'var(--lime)', hair: 'curly', says: 'play' },
  { x: 384, y: 498, r: 62, s: 1, shirt: 'var(--white)', hair: 'long' },
  { x: 180, y: 494, r: 52, s: 0, shirt: 'var(--lime)', hair: 'cap' },
  { x: 72, y: 356, r: 62, s: 2, shirt: 'var(--white)', hair: 'scarf', cloth: 'var(--lime)', says: 'star' },
  { x: 104, y: 160, r: 60, s: 1, shirt: 'var(--lime)', hair: 'short', says: 'chat' },
]

const hairs = {
  short: <path d="M-25 -8Q-28 -38 0 -38Q28 -38 25 -8Q20 -22 6 -22Q-14 -20 -25 -8Z" fill="#1d1410" />,
  curly: <g fill="#1d1410"><circle cx="-20" cy="-20" r="12" /><circle cx="-8" cy="-32" r="13" /><circle cx="10" cy="-32" r="13" /><circle cx="21" cy="-19" r="12" /></g>,
  long: <path d="M-27 24Q-34 -38 0 -38Q34 -38 27 24Q18 20 22 -8Q6 -10 -2 -22Q-8 -10 -22 -6Q-18 18 -27 24Z" fill="#3a2317" />,
  cap: <path d="M-26 -10Q-26 -38 0 -38Q26 -38 26 -12H44Q42 -4 26 -5H-26Z" fill="var(--black)" />,
}

const signs = {
  heart: <path d="M0 11C-20 -2 -13 -15 -5 -13Q-1 -12 0 -7Q1 -12 5 -13C13 -15 20 -2 0 11Z" fill="var(--blue)" />,
  play: <path d="M-7 -11L12 0L-7 11Z" fill="var(--blue)" />,
  star: <path d="M0 -14C1.5 -4 4 -1.5 14 0C4 1.5 1.5 4 0 14C-1.5 4 -4 1.5 -14 0C-4 -1.5 -1.5 -4 0 -14Z" fill="var(--blue)" />,
  chat: <g fill="var(--blue)"><circle cx="-10" r="3.6" /><circle r="3.6" /><circle cx="10" r="3.6" /></g>,
}

function Student({ x, y, r, s, shirt, hair, cloth, says, i }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="iv-net__pop" style={{ '--i': i }}>
        <g transform={`scale(${r / 60})`}>
          <clipPath id={`iv-net-${i}`}><circle r="60" /></clipPath>
          <circle r="60" fill="#7d7df6" />
          <g clipPath={`url(#iv-net-${i})`}>
            <path d="M-46 66Q-44 30 0 30T46 66Z" fill={shirt} />
            <path d="M-10 16H10V34Q0 42 -10 34Z" fill={skin[s]} />
            {hair === 'scarf' && <path d="M-32 -6Q-34 -42 0 -42T32 -6Q34 20 24 40Q0 54 -24 40Q-34 20 -32 -6Z" fill={cloth} />}
            <ellipse cx="0" cy="-4" rx="23" ry="27" fill={skin[s]} />
            {hair === 'scarf' ? <path d="M-25 -8Q-24 -34 0 -34T25 -8Q16 -25 0 -25T-25 -8Z" fill={cloth} /> : hairs[hair]}
            <circle cx="-9" cy="-3" r="2.8" fill="var(--black)" /><circle cx="9" cy="-3" r="2.8" fill="var(--black)" />
            <path d="M-9 8Q0 18 9 8Z" fill="var(--white)" />
          </g>
          <circle r="60" fill="none" stroke="var(--white)" strokeWidth="5" />
        </g>
        {says && (
          <g transform={`translate(${r * 0.86} ${-r * 0.8})`}><g className="iv-net__says" style={{ '--i': i }}><path d="M-26 -22H26A10 10 0 0 1 36 -12V12A10 10 0 0 1 26 22H-8L-26 36V22A10 10 0 0 1 -36 12V-12A10 10 0 0 1 -26 -22Z" fill="var(--lime)" />{signs[says]}</g></g>
        )}
      </g>
    </g>
  )
}

export function StudentNetwork({ label }) {
  return (
    <svg className="iv-net" viewBox="0 -10 600 590" aria-hidden="true">
      <g fill="none" stroke="var(--white)" strokeWidth="3" opacity=".35">
        <path d={`M${students.map(({ x, y }) => `${x} ${y}`).join('L')}Z`} />
      </g>
      <g className="iv-net__lines" fill="none" stroke="var(--lime)" strokeWidth="5" strokeLinecap="round" strokeDasharray="2 16">
        {students.map(({ x, y }) => <path key={x} d={`M300 296L${x} ${y}`} />)}
      </g>
      <g className="iv-net__brand">
        <circle cx="300" cy="296" r="92" fill="var(--lime)" />
        <path d="M300 222C302.500 239 307 243.500 324 246C307 248.500 302.500 253 300 270C297.500 253 293 248.500 276 246C293 243.500 297.500 239 300 222Z" fill="var(--blue)" />
        <text x="300" y="316" textAnchor="middle" fill="var(--black)" fontSize="27" fontWeight="800">{label}</text>
      </g>
      {students.map((p, i) => <Student key={p.x} {...p} i={i} />)}
    </svg>
  )
}
