import logo from '../assets/logos/wordmark.png'

// the bus in its simple, small drawing, facing right (92 x 56) on the loader's world
const Wheel = ({ x }) => (
  <g transform={`translate(${x} 47)`}>
    <circle r="8.5" fill="var(--black)" />
    <g className="iv-world__wheel"><circle r="4.6" fill="var(--light-grey)" /><path d="M-4.6 0H4.6M0 -4.6V4.6" stroke="var(--black)" strokeWidth="1.4" /></g>
  </g>
)

export function SmallBus() {
  return (
    <>
      <g className="iv-world__hop">
        <path d="M14 3Q40 -3 60 3Q40 8 14 3Z" fill="var(--lime)" stroke="var(--black)" strokeWidth="1" />
        <path d="M4 14Q4 6 12 6H70Q78 6 81 13L86 26Q89 30 89 35V42Q89 46 85 46H8Q4 46 4 42Z" fill="var(--white)" />
        <path d="M4 41H89V42Q89 46 85 46H8Q4 46 4 42Z" fill="var(--blue)" />
        <path d="M9 9H21V18H9ZM24 9H36V18H24ZM39 9H51V18H39ZM54 9H66V18H54Z" fill="#15153a" />
        <path d="M70 9H73Q75 9 76 12L80 23H70Z" fill="#15153a" />
        <image href={logo} x="8" y="18.5" width="60" height="24.5" preserveAspectRatio="xMidYMid meet" />
        <path d="M86 30Q89 30 89 35H85Q84 32 86 30Z" fill="var(--lime)" />
      </g>
      <Wheel x={22} /><Wheel x={70} />
    </>
  )
}
