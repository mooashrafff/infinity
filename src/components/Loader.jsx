import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import logo from '../assets/logos/wordmark.png'
import { tr } from '../lib/lang'

// The Infinity Vibes bus driving around a turning world. Timing: loader.css
const land = (
  <>
    {/* Americas */}
    <path d="M18 78Q30 62 54 66T80 84Q76 98 64 104L60 118Q50 118 44 106Q24 98 18 78Z" /><path d="M62 124Q78 120 92 136Q96 150 84 164Q76 186 68 194Q60 176 62 158Q52 140 62 124Z" />
    {/* Europe and Africa */}
    <path d="M128 92Q126 78 142 74Q150 62 170 68L176 86Q160 98 148 94Q138 102 128 92Z" /><path d="M130 112Q144 100 166 106L186 112Q188 124 200 130Q198 142 188 148Q188 172 172 186Q160 184 160 164Q156 150 144 148Q126 144 130 112Z" />
    {/* Asia and Australia */}
    <path d="M184 84Q196 62 226 66Q262 60 280 80Q276 98 262 104Q260 122 248 120L242 130Q234 128 232 116L222 132Q212 124 210 110Q194 112 184 84Z" /><path d="M248 158Q262 146 282 154Q290 168 278 178Q262 182 252 174Z" />
  </>
)

const leaf = 'M0 0Q8 -11 19 -5Q21 -2 20 2Q11 -4 0 0Z'
const Palm = ({ at, size = 1 }) => (
  <g className={size < 1 ? 'iv-world__small' : undefined} transform={`rotate(${at} 150 150) translate(150 64) scale(${size})`}>
    <path d="M-2.5 0Q2 -14 -1 -27H2.5Q6 -13 3.5 0Z" fill="var(--white)" />
    <g transform="translate(1 -27)" fill="var(--lime)">{[-62, -20, 24].map((a) => <g key={a}><path d={leaf} transform={`rotate(${a})`} /><path d={leaf} transform={`scale(-1 1) rotate(${a})`} /></g>)}</g>
  </g>
)
const Pyramids = ({ at }) => (
  <g transform={`rotate(${at} 150 150) translate(150 66)`}>
    <path d="M2 0L15 -19L28 0Z" fill="var(--white)" /><path d="M15 -19L28 0H19Z" fill="#b9b9f7" />
    <path d="M-28 0L-8 -30L12 0Z" fill="var(--white)" /><path d="M-8 -30L12 0H-2Z" fill="#b9b9f7" />
  </g>
)

const Wheel = ({ x }) => (
  <g transform={`translate(${x} 47)`}>
    <circle r="8.5" fill="var(--black)" />
    <g className="iv-world__wheel"><circle r="4.6" fill="var(--light-grey)" /><path d="M-4.6 0H4.6M0 -4.6V4.6" stroke="var(--black)" strokeWidth="1.4" /></g>
  </g>
)

function World() {
  return (
    <svg className="iv-world" viewBox="0 0 300 300" aria-hidden="true">
      <defs><clipPath id="iv-world-sea"><circle cx="150" cy="150" r="86" /></clipPath></defs>
      <circle cx="150" cy="150" r="86" fill="#26269c" />
      <g clipPath="url(#iv-world-sea)">
        <g transform="translate(0 22)" fill="var(--lime)" stroke="var(--lime)" strokeWidth="7" strokeLinejoin="round"><g className="iv-world__land">{land}<g transform="translate(290 0)">{land}</g></g></g>
        <path d="M64 150H236M76 106H224M76 194H224" stroke="var(--white)" strokeWidth="1" opacity=".18" />
      </g>
      <circle cx="150" cy="150" r="86" fill="none" stroke="var(--white)" strokeWidth="5" />
      <g className="iv-world__rim"><Palm at={-64} /><Palm at={-47} size={.72} /><Pyramids at={28} /><Palm at={96} /><Pyramids at={160} /><Palm at={214} /><Palm at={231} size={.72} /></g>
      <g className="iv-world__bus">
        <g transform="translate(90.5 -7) scale(1.29)"><g className="iv-world__hop">
          <path d="M14 3Q40 -3 60 3Q40 8 14 3Z" fill="var(--lime)" stroke="var(--black)" strokeWidth="1" />
          <path d="M4 14Q4 6 12 6H70Q78 6 81 13L86 26Q89 30 89 35V42Q89 46 85 46H8Q4 46 4 42Z" fill="var(--white)" />
          <path d="M4 38H89V42Q89 46 85 46H8Q4 46 4 42Z" fill="var(--lime)" />
          <path d="M9 11H21V21H9ZM24 11H36V21H24ZM39 11H51V21H39ZM54 11H66V21H54Z" fill="#15153a" />
          <path d="M70 11H73Q75 11 76 14L80 24H70Z" fill="#15153a" />
          <image href={logo} x="12" y="20.5" width="50" height="20" preserveAspectRatio="xMidYMid meet" />
          <path d="M86 30Q89 30 89 35H85Q84 32 86 30Z" fill="var(--lime)" />
        </g><Wheel x={22} /><Wheel x={70} /></g>
      </g>
    </svg>
  )
}

// stay: keeps driving until the browser has opened the next page (language change). Without it it fades away by itself.
export function Loader({ stay, onDone }) {
  return (
    <div className={`iv-loader${stay ? ' iv-loader--stay' : ''}`} role="status" dir="ltr" onAnimationEnd={(e) => e.animationName === 'iv-loader-out' && onDone?.()}>
      <World />
      <p>{tr('On our way...')}</p>
    </div>
  )
}

// between two pages. The first page a visitor opens shows at once
export function PageLoader() {
  const { pathname } = useLocation()
  const [last, setLast] = useState(pathname)
  const [on, setOn] = useState(false)
  if (pathname !== last) { setLast(pathname); setOn(true) }
  return on && <Loader key={pathname} onDone={() => setOn(false)} />
}
