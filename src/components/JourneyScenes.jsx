// The landscapes along the road of "Our Journey". Each is 1440 x 420 and stands on the road (y = 420).
// Phones only see the middle (x 380 to 1060), so the important things are there.
// Colours come from the stop: --a far, --b middle, --c near, all mixed from its sky colour (journey.css).

const Sun = ({ x, y, r, fill = 'var(--lime)' }) => <circle className="iv-sc__sun" cx={x} cy={y} r={r} fill={fill} />
const Cloud = ({ x, y, s = 1 }) => <path className="iv-sc__drift" d="M0 0Q4 -26 32 -24Q46 -48 74 -36Q100 -40 104 -16Q128 -14 126 0Z" transform={`translate(${x} ${y}) scale(${s})`} fill="var(--a)" />

function Palm({ x, y = 420, s = 1, leaf = 'var(--lime)', trunk = 'var(--c)' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-7 0C0 -50 -4 -95 8 -140L16 -138C8 -92 10 -48 8 0Z" fill={trunk} />
      <g className="iv-sc__sway" fill={leaf}>
        <path d="M12 -140C-16 -176 -62 -166 -80 -122C-50 -146 -18 -146 12 -140Z" />
        <path d="M12 -140C40 -178 84 -166 100 -122C72 -146 42 -146 12 -140Z" />
        <path d="M12 -140C-18 -150 -58 -130 -58 -84C-38 -116 -16 -130 12 -140Z" />
        <path d="M12 -140C44 -150 80 -128 80 -84C60 -116 38 -130 12 -140Z" />
        <path d="M12 -140C0 -176 -24 -196 -52 -192C-26 -180 -6 -164 12 -140Z" />
        <path d="M12 -140C22 -178 46 -196 74 -190C48 -180 28 -164 12 -140Z" />
      </g>
    </g>
  )
}

function Sea({ y, fill = 'var(--a)', lines = 'var(--white)' }) {
  return (
    <g>
      <rect y={y} width="1440" height={420 - y} fill={fill} />
      <g className="iv-sc__waves" stroke={lines} strokeWidth="4" strokeLinecap="round" fill="none" opacity=".75">
        {[[120, 18], [430, 30], [700, 16], [980, 34], [1250, 20], [260, 52], [590, 60], [860, 54], [1120, 64]].filter(([, d]) => y + d < 408).map(([x, d]) => <path key={x} d={`M${x} ${y + d}q14 -10 28 0t28 0t28 0`} />)}
      </g>
    </g>
  )
}

const Boat = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><g className="iv-sc__bob"><path d="M4 -10V-92L62 -10Z" fill="var(--white)" /><path d="M-4 -10V-74L-42 -10Z" fill="var(--lime)" /><path d="M-56 -4H70L52 18H-36Z" fill="var(--c)" /></g></g>
)

const Stars = () => (
  <g className="iv-sc__stars" fill="var(--white)">
    {[[90, 60, 3], [210, 120, 2], [330, 40, 3], [440, 96, 2], [520, 30, 3], [610, 120, 2], [700, 54, 3], [800, 20, 2], [890, 92, 3], [1010, 40, 2], [1100, 110, 3], [1230, 50, 2], [1350, 96, 3]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}
  </g>
)

const Hut = ({ x, s = 1 }) => (
  <g transform={`translate(${x} 420) scale(${s})`}><rect x="-44" y="-62" width="88" height="62" fill="var(--c)" /><rect x="-13" y="-42" width="26" height="42" fill="var(--lime)" /><path d="M-66 -56L0 -112L66 -56Z" fill="var(--white)" /><path d="M-40 -56L0 -104M-12 -56L0 -104M16 -56L0 -104M44 -56L0 -104" stroke="var(--light-grey)" strokeWidth="4" /></g>
)

const Block = ({ x, w, h, fill = 'var(--b)', lights = true }) => (
  <g><rect x={x} y={420 - h} width={w} height={h} fill={fill} />
    {lights && Array.from({ length: Math.floor((h - 30) / 34) }, (_, r) => [0.22, 0.6].map((c) => <rect key={`${r}${c}`} x={x + w * c} y={420 - h + 18 + r * 34} width={w * 0.17} height="14" rx="2" fill={(r + x) % 3 ? 'var(--white)' : 'var(--lime)'} opacity={(r * 7 + x) % 4 ? 0.28 : 0.95} />))}
  </g>
)

const scenes = {
  // Cairo, where every trip starts
  cairo: () => (
    <>
      <Sun x={1010} y={210} r={92} />
      <Cloud x={240} y={120} /><Cloud x={1180} y={90} s={0.8} />
      <path d="M560 420L800 150L1040 420Z" fill="var(--a)" /><path d="M800 150L1040 420H860Z" fill="var(--b)" />
      <path d="M900 420L1090 220L1280 420Z" fill="var(--a)" /><path d="M1090 220L1280 420H1140Z" fill="var(--b)" />
      <path d="M0 420V372Q240 330 520 372T1040 372T1440 360V420Z" fill="var(--c)" />
      <Palm x={470} s={1.05} /><Palm x={1300} s={1.2} /><Palm x={120} s={1.1} />
    </>
  ),
  station: () => (
    <>
      <Sun x={500} y={170} r={62} />
      <Cloud x={860} y={84} s={1.1} /><Cloud x={120} y={130} s={0.8} />
      {[[0, 110, 190], [120, 80, 260], [210, 130, 150], [350, 90, 230], [450, 120, 130], [1000, 110, 200], [1120, 90, 280], [1220, 120, 170], [1350, 90, 240]].map(([x, w, h]) => <Block key={x} x={x} w={w} h={h} fill="var(--a)" />)}
      <path d="M330 420V400H1130V420Z" fill="var(--c)" />
      {/* the bus stop */}
      <path d="M856 400V232M1084 400V232" stroke="var(--black)" strokeWidth="10" /><rect x="874" y="256" width="192" height="104" rx="8" fill="var(--white)" opacity=".3" />
      <rect x="826" y="214" width="288" height="24" rx="12" fill="var(--lime)" /><rect x="884" y="352" width="172" height="14" rx="7" fill="var(--white)" /><path d="M904 366V400M1036 366V400" stroke="var(--white)" strokeWidth="8" />
      <rect x="930" y="318" width="34" height="34" rx="6" fill="var(--black)" /><path d="M940 318V308H954V318" fill="none" stroke="var(--black)" strokeWidth="5" />
      <rect x="974" y="326" width="28" height="26" rx="6" fill="var(--lime)" />
      <Palm x={760} s={0.95} />
    </>
  ),
  dahab: () => (
    <>
      <Sun x={940} y={120} r={54} />
      <path d="M0 420V250L110 160L190 220L300 96L410 210L500 130L610 236L720 150L820 250L930 180L1040 262L1180 140L1300 230L1440 130V420Z" fill="var(--a)" />
      <path d="M0 420V310L130 230L240 290L360 190L470 290L600 226L700 300H1440V420Z" fill="var(--b)" />
      <Sea y={300} fill="#7d7df6" />
      <Boat x={860} y={330} s={1.05} /><Boat x={1180} y={322} s={0.7} />
      {/* a kite surfer */}
      <path className="iv-sc__bob" d="M560 120Q620 70 690 110Q630 104 560 120Z" fill="var(--lime)" /><path d="M576 116L640 330M676 108L640 330" stroke="var(--white)" strokeWidth="2" />
      <path d="M618 358Q642 368 668 354" stroke="var(--white)" strokeWidth="9" strokeLinecap="round" fill="none" /><path d="M636 356L630 330L646 318M630 330L652 344L646 356" stroke="var(--black)" strokeWidth="8" strokeLinecap="round" fill="none" /><circle cx="646" cy="306" r="9" fill="var(--black)" />
      <path d="M0 420V388Q160 360 340 396T560 420Z" fill="var(--c)" /><Palm x={420} s={1.1} /><Palm x={150} s={1.35} /><Palm x={1330} s={1.2} />
    </>
  ),
  nuweiba: () => (
    <>
      <Sun x={760} y={214} r={74} />
      <path d="M0 420V230L140 150L280 240L430 170L560 262L640 300H1440V420Z" fill="var(--a)" /><path d="M900 300L1060 190L1180 260L1320 170L1440 240V420H900Z" fill="var(--b)" />
      <Sea y={292} fill="#7171f2" />
      <path d="M0 420V376Q300 340 640 380T1440 366V420Z" fill="var(--c)" />
      <Hut x={470} /><Hut x={590} s={0.8} /><Hut x={1180} s={1.1} />
      <Palm x={392} s={1.15} /><Palm x={1050} s={1.25} /><Palm x={210} s={1} /><Palm x={1330} s={1.1} />
      {/* camp fire */}
      <path d="M760 410L812 396M760 396L812 410" stroke="var(--black)" strokeWidth="9" strokeLinecap="round" /><path className="iv-sc__fire" d="M786 398C762 386 768 360 786 336C800 358 814 372 786 398Z" fill="var(--lime)" />
    </>
  ),
  siwa: () => (
    <>
      <Sun x={540} y={130} r={50} />
      <path d="M0 420V300Q200 210 420 290T860 270T1440 250V420Z" fill="var(--a)" />
      {/* the old mud town */}
      <path d="M760 340V250L786 236V206L820 196V164L856 152V128L888 120L914 132V168L948 178V214L990 222V256L1030 264V340Z" fill="var(--b)" />
      {[[806, 250], [840, 214], [876, 160], [900, 206], [930, 240], [970, 260], [864, 258], [1000, 292], [800, 296], [904, 292]].map(([x, y]) => <path key={x} d={`M${x} ${y}v-12a7 7 0 0 1 14 0v12Z`} fill="var(--lime)" />)}
      <Sea y={334} fill="#8f8ff8" />
      <g fill="var(--white)"><path d="M380 372Q430 346 500 362T620 372Q560 388 480 384T380 372Z" /><path d="M900 384Q950 362 1020 374T1120 386Q1040 400 970 396T900 384Z" /><path d="M60 392Q140 368 240 384T300 400H60Z" /></g>
      {[[90, 1.2], [200, 1], [330, 1.25], [700, 1.05], [1080, 1.3], [1190, 1], [1320, 1.3]].map(([x, s]) => <Palm key={x} x={x} s={s} />)}
    </>
  ),
  sokhna: () => (
    <>
      <Sun x={900} y={130} r={70} /><Cloud x={420} y={110} /><Cloud x={1140} y={70} s={0.8} />
      {[[40, 170, 200], [230, 120, 150], [1180, 190, 190]].map(([x, w, h]) => <Block key={x} x={x} w={w} h={h} fill="var(--a)" />)}
      <Sea y={280} fill="#7d7df6" />
      <path d="M1010 300H1170L1146 330H1034Z" fill="var(--c)" /><rect x="1052" y="272" width="80" height="28" fill="var(--white)" /><rect x="1084" y="246" width="18" height="26" fill="var(--lime)" />
      <path d="M0 420V384Q360 350 720 384T1440 376V420Z" fill="var(--light-grey)" />
      {[[500, 'var(--lime)'], [800, 'var(--white)']].map(([x, c]) => (
        <g key={x}><path d={`M${x} 412V268`} stroke="var(--black)" strokeWidth="7" /><path d={`M${x - 92} 292A92 76 0 0 1 ${x + 92} 292Z`} fill={c} /><path d={`M${x - 32} 292Q${x - 26} 232 ${x} 217Q${x + 26} 232 ${x + 32} 292Z`} fill="var(--blue)" />
          <path d={`M${x + 34} 404H${x + 112}L${x + 138} 368`} fill="none" stroke="var(--black)" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" /></g>
      ))}
      <g className="iv-sc__bob"><circle cx="676" cy="386" r="20" fill="var(--white)" /><path d="M676 366A20 20 0 0 1 693 376L676 386ZM676 406A20 20 0 0 1 659 396L676 386Z" fill="var(--blue)" /></g>
      <Palm x={392} s={1.2} /><Palm x={1290} s={1.3} />
    </>
  ),
  alexandria: () => (
    <>
      <Sun x={1110} y={170} r={56} />
      <Sea y={320} fill="#6f6ff0" />
      {/* Qaitbay Citadel */}
      <g transform="translate(-160 0)">
      <g fill="var(--white)">
        <path d="M560 366V276H576V262H592V276H610V262H626V276H1010V262H1026V276H1044V262H1060V276H1076V366Z" />
        <path d="M660 276V150H680V136H698V150H722V136H740V150H764V136H782V150H806V136H824V150H848V136H866V150H890V136H908V150H930V276Z" />
        <path d="M638 366V132A26 26 0 0 1 690 132V366ZM900 366V132A26 26 0 0 1 952 132V366Z" />
      </g>
      <path d="M764 366V316A31 31 0 0 1 826 316V366Z" fill="var(--c)" /><g fill="var(--blue)">{[720, 785, 850].map((x) => <path key={x} d={`M${x} 226v-24a10 10 0 0 1 20 0v24Z`} />)}{[657, 919].map((x) => <path key={x} d={`M${x} 190v-18a7 7 0 0 1 14 0v18Z`} />)}{[590, 1020].map((x) => <path key={x} d={`M${x} 330v-16a9 9 0 0 1 18 0v16Z`} />)}</g>
      <path d="M795 136V84" stroke="var(--black)" strokeWidth="5" /><path className="iv-sc__flag" d="M797 84Q820 74 846 86V112Q820 100 797 110Z" fill="var(--lime)" />
      <path d="M470 420V380Q540 352 660 364H1010Q1120 358 1180 420Z" fill="var(--b)" />
      </g>
      <g className="iv-sc__birds" fill="none" stroke="var(--white)" strokeWidth="5" strokeLinecap="round"><path d="M560 110q14 -14 24 0q10 -14 24 0" /><path d="M1020 170q12 -12 20 0q8 -12 20 0" /><path d="M500 60q10 -10 17 0q7 -10 17 0" /></g>
      <Boat x={290} y={356} s={1} /><Boat x={1270} y={350} s={1.1} />
      <path d="M0 420V404H1440V420Z" fill="var(--c)" />
    </>
  ),
  fayoum: () => (
    <>
      <Sun x={880} y={120} r={58} />
      <path d="M0 420V280Q220 160 470 260T900 230T1440 190V420Z" fill="var(--a)" />
      <Sea y={316} fill="#8f8ff8" />
      <path d="M0 420V330Q190 250 420 340Q560 390 700 420Z" fill="var(--b)" /><path d="M0 420V330Q190 250 420 340Q250 320 160 420Z" fill="var(--c)" />
      <path d="M1440 420V270Q1230 250 1040 350Q960 396 840 420Z" fill="var(--b)" /><path d="M1440 420V270Q1230 250 1040 350Q1230 320 1300 420Z" fill="var(--c)" />
      {/* a jeep on the dune */}
      <g transform="translate(960 338) rotate(-22)"><path d="M0 0V-24H22L34 -46H82L92 -24H112V0Z" fill="var(--lime)" /><path d="M40 -26L47 -40H60V-26ZM66 -26V-40H77L84 -26Z" fill="var(--black)" /><circle cx="26" cy="2" r="13" fill="var(--black)" /><circle cx="88" cy="2" r="13" fill="var(--black)" /><circle cx="26" cy="2" r="5" fill="var(--white)" /><circle cx="88" cy="2" r="5" fill="var(--white)" /></g>
      {/* a sandboarder */}
      <g transform="translate(330 306) rotate(16)"><path d="M-34 4H34" stroke="var(--white)" strokeWidth="8" strokeLinecap="round" /><path d="M-10 0L-4 -24L12 -2M-4 -24L2 -48M2 -44L-26 -54M2 -44L28 -38" fill="none" stroke="var(--lime)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" /><circle cx="5" cy="-60" r="9" fill="var(--lime)" /></g>
      <Palm x={720} y={420} s={0.95} />
    </>
  ),
  white: () => (
    <>
      <Stars /><circle cx="880" cy="92" r="46" fill="var(--white)" /><circle cx="900" cy="80" r="40" fill="var(--sky)" />
      <path d="M0 420V330Q240 270 520 326T1040 312T1440 300V420Z" fill="var(--a)" />
      <g fill="var(--white)">
        {/* the mushroom and the chicken */}
        <path d="M486 420Q500 330 478 268Q420 262 408 226Q430 170 530 168Q640 166 654 220Q646 262 576 270Q562 340 590 420Z" />
        <path transform="translate(290 0)" d="M800 420Q806 360 780 330Q746 290 776 246Q800 214 836 226Q846 190 876 188Q898 194 896 214L918 224L892 234Q894 262 880 280Q910 320 874 352Q860 384 872 420Z" />
        <path d="M150 420Q160 350 130 316Q120 270 190 258Q276 254 280 304Q256 344 270 420ZM1290 420Q1300 350 1270 300Q1300 236 1370 248Q1440 262 1412 320Q1400 360 1422 420Z" />
      </g>
      <g fill="var(--light-grey)"><path d="M530 168Q640 166 654 220Q646 262 576 270Q562 340 590 420H556Q534 340 548 262Q610 250 600 212Q590 180 530 168Z" /><path transform="translate(290 0)" d="M852 420Q842 380 856 344Q880 318 858 282Q884 300 880 280Q910 320 874 352Q860 384 872 420Z" /></g>
      <path d="M0 420V392Q360 366 720 394T1440 386V420Z" fill="var(--b)" />
      {/* the camp */}
      <path d="M640 408L694 340L748 408Z" fill="var(--lime)" /><path d="M694 340L712 408H676Z" fill="var(--black)" /><path className="iv-sc__fire" d="M776 408C760 398 764 380 776 364C786 378 796 390 776 408Z" fill="var(--lime)" />
    </>
  ),
  // 2026: the city that the new Infinity Vibes lights up
  city: () => (
    <>
      <Stars />
      <g className="iv-sc__beams" fill="var(--lime)"><path d="M740 330L570 0H670Z" /><path d="M960 330L1030 0H1130Z" /></g>
      {[[0, 120, 190], [130, 90, 290], [230, 120, 220], [360, 90, 330], [980, 110, 310], [1100, 90, 220], [1200, 120, 340], [1330, 110, 240]].map(([x, w, h]) => <Block key={x} x={x} w={w} h={h} fill="var(--a)" />)}
      {/* a stage */}
      <g transform="translate(130 0)">
      <path d="M500 420V150M940 420V150M484 158H956" stroke="var(--white)" strokeWidth="10" /><path d="M500 176L520 158L540 176L560 158L580 176L600 158L620 176L640 158L660 176L680 158L700 176L720 158L740 176L760 158L780 176L800 158L820 176L840 158L860 176L880 158L900 176L920 158L940 176" fill="none" stroke="var(--white)" strokeWidth="4" />
      <rect x="530" y="200" width="380" height="156" rx="10" fill="var(--blue)" /><path d="M720 214C726 262 742 272 786 278C742 284 726 294 720 342C714 294 698 284 654 278C698 272 714 262 720 214Z" fill="var(--lime)" />
      <path d="M560 226L600 278L560 330M880 226L840 278L880 330" fill="none" stroke="var(--white)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="470" y="362" width="500" height="30" rx="6" fill="var(--white)" /><rect x="450" y="390" width="540" height="30" fill="var(--light-grey)" />
      {/* the crowd */}
      <g className="iv-sc__crowd" fill="var(--black)" stroke="var(--blue)" strokeWidth="3">{Array.from({ length: 15 }, (_, i) => <g key={i} transform={`translate(${474 + i * 35} ${424 + (i % 3) * 5})`}><circle cy="-44" r="11" /><path d="M-15 0Q-14 -30 0 -30T15 0Z" />{i % 3 === 0 && <path d="M-11 -20L-20 -52M11 -20L20 -52" strokeWidth="7" stroke="var(--black)" strokeLinecap="round" />}</g>)}</g>
      </g>
    </>
  ),
}

export function JourneyScene({ name }) {
  const Draw = scenes[name] ?? scenes.cairo
  return <svg className="iv-sc" viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><Draw /></svg>
}
