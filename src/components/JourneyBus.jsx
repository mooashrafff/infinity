import logo from '../assets/logos/wordmark.png'

// The Infinity Vibes tour bus, drawn facing right. The road page turns the wheels (.iv-bus__wheel)
// and keeps the logo readable when the bus drives to the left (.iv-bus__logo).
const windows = [30, 86, 142, 198]

function Wheel({ x }) {
  return (
    <g transform={`translate(${x} 150)`}>
      <circle r="27" fill="#0d0d10" />
      <g className="iv-bus__wheel">
        <circle r="16" fill="var(--light-grey)" />
        <circle r="13" fill="var(--blue)" />
        {[0, 72, 144, 216, 288].map((a) => <rect key={a} x="-2.2" y="-13" width="4.4" height="12" rx="2" fill="var(--white)" transform={`rotate(${a})`} />)}
        <circle r="4.5" fill="var(--lime)" />
      </g>
    </g>
  )
}

export function JourneyBus() {
  return (
    <svg className="iv-bus" viewBox="0 -24 384 202" aria-hidden="true">
      <defs>
        <clipPath id="iv-bus-body"><path d="M14 44Q14 14 44 14H296Q326 14 340 40L362 88Q370 102 370 118V138Q370 150 358 150H26Q14 150 14 138Z" /></clipPath>
        <clipPath id="iv-bus-glass">{windows.map((x) => <rect key={x} x={x} y="30" width="50" height="40" rx="8" />)}</clipPath>
      </defs>

      {/* luggage and a surfboard on the roof */}
      <path d="M62 -3Q150 -15 238 -3Q150 7 62 -3Z" fill="var(--lime)" />
      <path d="M62 -3H238" stroke="var(--black)" strokeWidth="1.5" />
      <rect x="84" y="-18" width="40" height="18" rx="4" fill="var(--black)" /><rect x="97" y="-22" width="14" height="5" rx="2.5" fill="none" stroke="var(--black)" strokeWidth="2.5" />
      <rect x="130" y="-14" width="30" height="14" rx="4" fill="var(--white)" /><path d="M138 -14V0M152 -14V0" stroke="var(--blue)" strokeWidth="3" />
      <path d="M50 8V1H250V8M100 1V8M150 1V8M200 1V8" fill="none" stroke="#2a2a2f" strokeWidth="4" strokeLinecap="round" />

      {/* body */}
      <g clipPath="url(#iv-bus-body)">
        <rect x="0" y="0" width="384" height="160" fill="var(--white)" />
        <path d="M0 78H330Q352 78 384 96V160H0Z" fill="var(--blue)" />
        <path d="M0 78H330Q352 78 384 96" fill="none" stroke="var(--lime)" strokeWidth="7" />
        <path d="M0 136C70 112 92 160 150 142" fill="none" stroke="var(--lime)" strokeWidth="5" opacity="0" />
        <rect x="0" y="142" width="384" height="12" fill="#26269c" />
        <rect x="0" y="14" width="384" height="5" fill="var(--light-grey)" />
      </g>

      {/* passengers behind the glass */}
      {windows.map((x) => <rect key={x} x={x} y="30" width="50" height="40" rx="8" fill="#15153a" />)}
      <g clipPath="url(#iv-bus-glass)">
        {[[54, 'var(--lime)'], [110, '#8d8df5'], [168, 'var(--white)'], [222, 'var(--lime)']].map(([x, shirt]) => (
          <g key={x}><path d={`M${x - 16} 76Q${x - 14} 58 ${x} 58T${x + 16} 76Z`} fill={shirt} /><circle cx={x} cy="50" r="9.5" fill="#c98f6b" /><path d={`M${x - 10} 49A10 10 0 0 1 ${x + 10} 49Q${x} 42 ${x - 10} 49Z`} fill="#1d1410" /></g>
        ))}
        {windows.map((x) => <path key={x} d={`M${x + 6} 72L${x + 26} 28H${x + 36}L${x + 16} 72Z`} fill="var(--white)" opacity=".14" />)}
      </g>

      {/* door, windscreen, driver */}
      <path d="M258 30H294V142H258Z" fill="#15153a" stroke="var(--white)" strokeWidth="3" />
      <path d="M276 30V142" stroke="var(--white)" strokeWidth="2.5" />
      <path d="M302 30H312Q322 30 328 41L346 78H302Z" fill="#15153a" />
      <path d="M308 78Q309 60 320 60T334 78Z" fill="var(--blue)" /><circle cx="319" cy="52" r="8.5" fill="#c98f6b" /><path d="M309 51Q311 41 320 41Q329 42 331 49Z" fill="var(--lime)" />
      <path d="M306 74L320 32H326L312 74Z" fill="var(--white)" opacity=".14" />
      <path d="M338 46L352 42V60" fill="none" stroke="#2a2a2f" strokeWidth="4" strokeLinecap="round" /><rect x="347" y="56" width="9" height="18" rx="4" fill="#2a2a2f" />

      {/* lights and bumper */}
      <path d="M350 108Q366 106 369 120H352Q346 120 350 108Z" fill="var(--lime)" />
      <rect x="11" y="96" width="8" height="24" rx="4" fill="var(--lime)" />
      <rect x="326" y="138" width="50" height="13" rx="6.5" fill="#2a2a2f" /><rect x="8" y="138" width="34" height="13" rx="6.5" fill="#2a2a2f" />

      {/* wheel arches, wheels */}
      {[78, 304].map((x) => <path key={x} d={`M${x - 34} 152A34 34 0 0 1 ${x + 34} 152Z`} fill="#0d0d2a" />)}
      <Wheel x={78} /><Wheel x={304} />

      {/* the real logo */}
      <g className="iv-bus__logo"><image href={logo} x="124" y="76" width="118" height="78" preserveAspectRatio="xMidYMid meet" /></g>
    </svg>
  )
}
