// A small copy of the Our Journey tour bus (JourneyBus.jsx), for the trip cards: same colours and shape,
// without the passengers (too small to see). Faces right; the wheels turn with .iv-minibus__wheel.
const windows = [30, 86, 142, 198]

function Wheel({ x }) {
  return (
    <g transform={`translate(${x} 150)`}>
      <circle r="27" fill="#0d0d10" />
      <g className="iv-minibus__wheel">
        <circle r="16" fill="var(--light-grey)" />
        <circle r="13" fill="var(--blue)" />
        {[0, 72, 144, 216, 288].map((a) => <rect key={a} x="-2.2" y="-13" width="4.4" height="12" rx="2" fill="var(--white)" transform={`rotate(${a})`} />)}
        <circle r="4.5" fill="var(--lime)" />
      </g>
    </g>
  )
}

export function MiniBus() {
  return (
    <svg className="iv-minibus" viewBox="0 -24 384 202" aria-hidden="true">
      {/* luggage on the roof */}
      <path d="M62 -3Q150 -15 238 -3Q150 7 62 -3Z" fill="var(--lime)" />
      <rect x="84" y="-18" width="40" height="18" rx="4" fill="#2a2a2f" />
      <rect x="130" y="-14" width="30" height="14" rx="4" fill="var(--white)" />
      <path d="M50 8V1H250V8M100 1V8M150 1V8M200 1V8" fill="none" stroke="#2a2a2f" strokeWidth="4" strokeLinecap="round" />

      {/* body: white top, blue bottom with a lime line (one path, no clipping, so many buses can share a page) */}
      <path d="M14 44Q14 14 44 14H296Q326 14 340 40L362 88Q370 102 370 118V138Q370 150 358 150H26Q14 150 14 138Z" fill="var(--white)" />
      <path d="M14 78H330Q352 78 366 96Q370 104 370 118V138Q370 150 358 150H26Q14 150 14 138Z" fill="var(--blue)" />
      <path d="M14 78H330Q352 78 366 96" fill="none" stroke="var(--lime)" strokeWidth="7" />

      {/* windows, door, windscreen */}
      {windows.map((x) => <rect key={x} x={x} y="30" width="50" height="40" rx="8" fill="#15153a" />)}
      {windows.map((x) => <path key={x} d={`M${x + 6} 70L${x + 24} 30H${x + 34}L${x + 16} 70Z`} fill="var(--white)" opacity=".16" />)}
      <path d="M258 30H294V142H258Z" fill="#15153a" stroke="var(--white)" strokeWidth="3" />
      <path d="M302 30H312Q322 30 328 41L346 78H302Z" fill="#15153a" />

      {/* lights and bumpers */}
      <path d="M350 108Q366 106 369 120H352Q346 120 350 108Z" fill="var(--lime)" />
      <rect x="11" y="96" width="8" height="24" rx="4" fill="#ff5a4e" />
      <rect x="326" y="138" width="50" height="13" rx="6.5" fill="#2a2a2f" /><rect x="8" y="138" width="34" height="13" rx="6.5" fill="#2a2a2f" />

      {[78, 304].map((x) => <path key={x} d={`M${x - 34} 152A34 34 0 0 1 ${x + 34} 152Z`} fill="#0d0d2a" />)}
      <Wheel x={78} /><Wheel x={304} />

      {/* the logo exactly as it is (public/imgs/bus-logo.png, see-through around it) */}
      <g className="iv-minibus__logo"><image href="/imgs/bus-logo.png" x="112" y="36" width="144" height="144" /></g>
    </svg>
  )
}
