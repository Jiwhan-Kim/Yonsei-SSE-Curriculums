import type { ReactNode } from 'react'
import { layerById, type LayerId } from './layers.ts'

/*
 * Nine drawings of the same addition, 5 + 3. The yellow mark is where it happens on that layer.
 * Circuits, layout and device share the usual CMOS drawing colors: gate red, active green, metal blue.
 */
const gate = 'var(--poly)', active = 'var(--diffusion)', metal = 'var(--metal)', mark = 'var(--mark)'
const ink = 'var(--ink)', silicon = '#e3e6e9', oxide = '#b9c0c7', pale = '#cfd4d9'

function Software() {
  return <g fontFamily="var(--mono)">
    <g fontSize="24" fill="#5b616a">
      <text x="36" y="76" textLength="144">int a = 5;</text>
      <text x="36" y="112" textLength="144">int b = 3;</text>
    </g>
    <rect x="171" y="147" width="138" height="56" fill={mark}/>
    <text x="36" y="188" fontSize="40" fontWeight="500" textLength="288">sum = a + b;</text>
    <text x="348" y="188" fontSize="40" fill="#8b929a" textLength="96">// 8</text>
  </g>
}

const slices = [[0, 0, 70], [1, 70, 48], [2, 118, 58], [0, 176, 72], [1, 248, 34], [2, 282, 34]]
function OperatingSystem() {
  const shade = [metal, '#8f979f', pale]
  return <g fontSize="17">
    {slices.map(([, x]) => x > 0 && <path key={x} d={`M${140 + x} 40V226`} stroke="#d9dde1" strokeWidth="1.5"/>)}
    {['내 프로그램', '음악 재생', '브라우저'].map((name, lane) => <text key={name} x="20" y={62 + lane * 46}>{name}</text>)}
    {slices.map(([lane, x, w]) => <rect key={x} x={140 + x} y={40 + lane * 46} width={w} height="32" fill={shade[lane]}/>)}
    <rect x="348" y="40" width="22" height="32" fill={mark}/>
    <text x="359" y="28" textAnchor="middle" fontWeight="600">5 + 3</text>
    <text x="20" y="216">CPU 코어 하나</text>
    {slices.map(([lane, x, w]) => <rect key={x} x={140 + x} y="194" width={w} height="32" fill={shade[lane]}/>)}
    <rect x="348" y="194" width="22" height="32" fill={mark}/>
    <text x="456" y="250" textAnchor="end" fontSize="15" fill="#5b616a">시간 →</text>
  </g>
}

const fields: [bits: string, label: string, use: string, fill: string][] = [
  ['0000000', '연산', '', mark], ['01011', 'a1', '읽기', active], ['01010', 'a0', '읽기', active],
  ['000', '연산', '', mark], ['01010', 'a0', '쓰기', metal], ['0110011', '연산', '', mark],
]
function Architecture() {
  let x = 24
  return <g>
    <rect x="25" y="40" width="75" height="46" fill={mark}/>
    <text x="32" y="75" fontSize="34" fontWeight="500" fontFamily="var(--mono)" textLength="286">
      add <tspan fill={metal}>a0</tspan>, <tspan fill={active}>a0</tspan>, <tspan fill={active}>a1</tspan>
    </text>
    {fields.map(([bits, label, use, fill], i) => {
      const w = bits.length * 13.5, left = x
      x += w
      return <g key={i} textAnchor="middle">
        <rect x={left + 1} y="126" width={w - 2} height="48" fill={fill}/>
        <text x={left + w / 2} y="157" fontSize="17" fontFamily="var(--mono)" fontWeight="500" textLength={bits.length * 10.2}
          fill={fill === mark ? ink : '#fff'}>{bits}</text>
        <text x={left + w / 2} y="198" fontSize="17" fontWeight="600">{label}</text>
        <text x={left + w / 2} y="220" fontSize="15" fill="#5b616a">{use}</text>
      </g>
    })}
  </g>
}

const stages = ['인출', '해독', '실행', '접근', '쓰기']
function Microarchitecture() {
  const left = 164, top = 28, w = 36, row = 46
  return <g>
    {['li  a0, 5', 'li  a1, 3', 'add a0, a0, a1', 'ret'].map((code, r) => <g key={code}>
      <text x="16" y={top + r * row + 23} fontSize="17" fontFamily="var(--mono)" fontWeight={r === 2 ? 500 : 400}
        textLength={code.length * 10.2} xmlSpace="preserve">{code}</text>
      {stages.map((stage, s) => {
        const here = r === 2 && s === 2
        return <g key={stage}>
          <rect x={left + (r + s) * w} y={top + r * row} width={w} height="34" fill={here ? mark : '#fff'} stroke={ink} strokeWidth="1.5"/>
          <text x={left + (r + s) * w + w / 2} y={top + r * row + 23} fontSize="16" textAnchor="middle" fontWeight={here ? 700 : 400}>{stage}</text>
        </g>
      })}
    </g>)}
    <g fill={metal} stroke={metal}>
      <path d={`M${left + 4 * w} ${top + 34}V${top + 2 * row}`} strokeWidth="3.5" fill="none"/>
      <circle cx={left + 4 * w} cy={top + 34} r="4.5"/><circle cx={left + 4 * w} cy={top + row + 34} r="4.5"/>
      <path d={`M${left + 4 * w - 7} ${top + 2 * row - 5}h14l-7 10z`} strokeWidth="1"/>
    </g>
    <text x="16" y="234" fontSize="16" fill="#5b616a">클록</text>
    {Array.from({ length: 8 }, (_, i) =>
      <text key={i} x={left + i * w + w / 2} y="234" fontSize="16" textAnchor="middle" fill="#5b616a">{i + 1}</text>)}
  </g>
}

const Contact = ({ x, y }: { x: number; y: number }) => <rect x={x - 6} y={y - 6} width="12" height="12" fill={ink}/>

/* A NAND2 cell: PMOS in parallel on top, NMOS in series below, the output joins the middle and the lower right. */
function Layout() {
  return <g>
    <rect x="130" y="22" width="200" height="216" fill={mark} opacity=".42"/>
    <g fill="#dfe3e6">
      <path d="M0 64h104v44H0zM0 156h104v44H0z"/>
      <path d="M30 54h12v156H30zM74 54h12v156H74z" fill={pale}/>
    </g>
    <path d="M150 64h160v44H150zM150 156h160v44H150z" fill={active}/>
    <path d="M196 54h14v156h-14zM250 54h14v156h-14z" fill={gate}/>
    <path d="M193 129h20v20h-20zM247 133h20v20h-20z" fill={gate}/>
    <g fill={metal} fillOpacity=".88">
      <path d="M0 22h330v24H295v48h-16V46H181v48h-16V46H0zM0 214h165v-44h16v44h149v24H0z"/>
      <path d="M222 78h16v32h57v76h-16v-60h-57z"/>
    </g>
    <Contact x={173} y={86}/><Contact x={230} y={86}/><Contact x={287} y={86}/>
    <Contact x={173} y={178}/><Contact x={287} y={178}/><Contact x={203} y={139}/><Contact x={257} y={143}/>
    <g fill="#fff" fontSize="15" fontWeight="600"><text x="14" y="39">VDD</text><text x="14" y="231">GND</text></g>
    {([['게이트', gate], ['활성 영역', active], ['금속 배선', metal], ['접점', ink]] as const).map(([name, fill], i) =>
      <g key={name} transform={`translate(352 ${70 + i * 33})`}>
        <rect width="16" height="16" fill={fill}/><text x="26" y="14" fontSize="17">{name}</text>
      </g>)}
  </g>
}

function Mos({ x, y, p, name, flip, on }: { x: number; y: number; p?: boolean; name: string; flip?: boolean; on: boolean }) {
  const side = flip ? -1 : 1
  return <g transform={`translate(${x} ${y})`}>
    <path d="M0-24v11m0 26v11" stroke={on ? metal : '#a9b0b7'} strokeWidth="3.5"/>
    <g transform={`scale(${side} 1)`} fill="none">
      <path d="M0-13h-13v26H0" stroke={on ? active : '#a9b0b7'} strokeWidth="5" strokeDasharray={on ? undefined : '18 6 4 6 18'}/>
      <path d={`M-22-14v28M${p ? -34 : -22} 0h-${p ? 12 : 24}`} stroke={on ? gate : '#a9b0b7'} strokeWidth="4"/>
      {p && <circle cx="-28.5" cy="0" r="5" stroke={on ? gate : '#a9b0b7'} strokeWidth="3" fill="#fff"/>}
    </g>
    <text x={side * -60} y="6" fontSize="17" textAnchor="middle" fontWeight="600" fill={on ? ink : '#7b828a'}>{name}</text>
  </g>
}
function Digital() {
  return <g>
    <g fill="none" stroke={ink} strokeWidth="2.5">
      <path d="M30 108H54M30 148H54M124 128H146"/>
      <path d="M54 92h24a36 36 0 0 1 0 72H54z" fill="#fff"/><circle cx="119" cy="128" r="5.5" fill="#fff"/>
    </g>
    <g fontSize="19" fontWeight="600" textAnchor="middle">
      <text x="18" y="115">1</text><text x="18" y="155">1</text><text x="158" y="135">0</text>
    </g>
    <circle cx="292" cy="148" r="33" fill={mark}/>
    <path d="M232 26h142" stroke={ink} strokeWidth="3"/><text x="192" y="32" fontSize="16" fontWeight="600">VDD</text>
    <Mos x={254} y={56} p name="A" on={false}/><Mos x={352} y={56} p flip name="B" on={false}/>
    <path d="M254 80v26h98V80" fill="none" stroke="#a9b0b7" strokeWidth="3.5"/>
    <path d="M303 106h105M303 104v22" stroke={metal} strokeWidth="3.5"/>
    <Mos x={303} y={148} name="A" on/><Mos x={303} y={196} name="B" on/>
    <path d="M285 222h36m-30 8h24m-17 8h10" stroke={ink} strokeWidth="3"/>
    <text x="418" y="112" fontSize="19" fontWeight="600">Y 0</text>
    <g fontSize="15" fill="#5b616a"><text x="303" y="62" textAnchor="middle">꺼짐</text><text x="334" y="178">켜짐</text></g>
  </g>
}

const Resistor = ({ x, y }: { x: number; y: number }) =>
  <path d={`M${x - 18} ${y}h18l5-10 10 20 10-20 10 20 10-20 10 20 5-10h18`} strokeLinejoin="bevel"/>
function Analog() {
  return <g>
    <circle cx="200" cy="112" r="19" fill={mark}/>
    <g fill="none" stroke={ink} strokeWidth="2.5">
      <path d="M72 78h16M72 146h16M184 78h16v68h-16M200 112h58M226 112V38h34M356 38h38v106M366 144h74M258 176h-26v30m-16 0h32m-26 8h20m-14 8h8"/>
      <Resistor x={106} y={78}/><Resistor x={106} y={146}/><Resistor x={278} y={38}/>
      <circle cx="66" cy="78" r="5"/><circle cx="66" cy="146" r="5"/><circle cx="446" cy="144" r="5"/>
    </g>
    <path d="M258 84v120l112-60z" fill={ink}/>
    <circle cx="200" cy="112" r="5" fill={ink}/><circle cx="226" cy="112" r="4" fill={ink}/><circle cx="394" cy="144" r="4" fill={ink}/>
    <g fill="#fff" fontSize="22" fontWeight="500"><text x="265" y="120">−</text><text x="265" y="183">+</text></g>
    <text x="284" y="149" fill="#fff" fontSize="13" fontWeight="600">OP AMP</text>
    <g fontSize="17" fontWeight="600">
      <text x="10" y="84">0.5 V</text><text x="10" y="152">0.3 V</text><text x="412" y="124">−0.8 V</text>
    </g>
    <g fontSize="16" textAnchor="middle"><text x="136" y="60">R</text><text x="136" y="128">R</text><text x="308" y="22">R</text></g>
  </g>
}

function Device() {
  return <g textAnchor="middle" fontSize="17">
    <path d="M30 130h420v110H30z" fill={silicon}/>
    <path d="M66 130h118v28q0 16-16 16H82q-16 0-16-16zM296 130h118v28q0 16-16 16h-86q-16 0-16-16z" fill={active}/>
    <path d="M184 130h112v15H184z" fill={mark}/>
    {[196, 214, 232, 250, 268].map(x => <circle key={x} cx={x} cy="137.500" r="3.200" fill={ink}/>)}
    <path d="M277 137.500h12m-5-4.500 5 4.500-5 4.500" fill="none" stroke={ink} strokeWidth="2"/>
    <path d="M176 120h128v10H176z" fill={oxide}/>
    <path d="M180 76h120v44H180z" fill={gate}/>
    <path d="M98 86h50v44H98zM332 86h50v44h-50z" fill={metal}/>
    <path d="M240 76V46" stroke={gate} strokeWidth="4"/>
    <g fill="#fff" fontWeight="600"><text x="240" y="104">게이트</text><text x="122" y="158">n+</text><text x="358" y="158">n+</text></g>
    <text x="123" y="74">소스</text><text x="357" y="74">드레인</text>
    <text x="240" y="167" fontWeight="600">채널</text><text x="240" y="222" fill="#5b616a">p형 실리콘</text>
    <text x="240" y="34" fontWeight="600"><tspan fontStyle="italic">V</tspan><tspan fontSize="13" dy="4">GS</tspan><tspan dy="-4"> &gt; </tspan>
      <tspan fontStyle="italic">V</tspan><tspan fontSize="13" dy="4">th</tspan></text>
  </g>
}

/* Positive resist: what the light touches dissolves, the masked strip survives and protects the gate. */
function Fabrication() {
  return <g textAnchor="middle" fontSize="17">
    {['도포', '노광', '현상', '식각'].map((step, i) => <g key={step} transform={`translate(${16 + i * 116} 0)`}>
      {i === 3 && <circle cx="50" cy="152" r="42" fill={mark}/>}
      <path d="M0 176h100v36H0z" fill={silicon}/><path d="M0 169h100v7H0z" fill={oxide}/>
      <path d={i < 3 ? 'M0 139h100v30H0z' : 'M33 139h34v30H33z'} fill={gate}/>
      {i < 2 && <path d="M0 115h100v24H0z" fill="#8f979f"/>}
      {i === 1 && <>
        <path d="M0 115h33v24H0zM67 115h33v24H67z" fill={pale}/>
        <path d="M33 66h34v11H33z" fill={ink}/>
        <path d="M9 40v62m-5-7 5 8 5-8M24 40v62m-5-7 5 8 5-8M76 40v62m-5-7 5 8 5-8M91 40v62m-5-7 5 8 5-8" fill="none" stroke={ink} strokeWidth="2"/>
      </>}
      {i === 2 && <path d="M33 115h34v24H33z" fill="#8f979f"/>}
      <text x="50" y="240">{step}</text>
      {i === 0 && <text x="50" y="132" fontSize="14" fill="#fff" fontWeight="600">감광막</text>}
      {i === 1 && <text x="50" y="58" fontSize="14" fontWeight="600">마스크</text>}
      {i === 3 && <text x="50" y="132" fontSize="15" fontWeight="600">게이트</text>}
    </g>)}
  </g>
}

const drawings: Record<LayerId, () => ReactNode> = {
  software: Software, os: OperatingSystem, architecture: Architecture, microarchitecture: Microarchitecture,
  layout: Layout, digital: Digital, analog: Analog, device: Device, fabrication: Fabrication,
}
/** The part of each drawing that shows through the window of a closed package. */
const glimpses: Record<LayerId, string> = {
  software: '180 120 110 110', os: '306 4 106 106', architecture: '11 100 120 120', microarchitecture: '270 88 92 92',
  layout: '176 84 112 112', digital: '248 102 92 92', analog: '150 62 100 100', device: '186 84 108 108', fabrication: '361 100 106 106',
}

export function Figure({ id }: { id: LayerId }) {
  const Drawing = drawings[id]
  return <svg className="drawing" viewBox="0 0 480 260" role="img" aria-label={layerById.get(id)!.scene}><Drawing/></svg>
}
export function Glimpse({ id }: { id: LayerId }) {
  const Drawing = drawings[id]
  return <svg className="glimpse" viewBox={glimpses[id]} aria-hidden="true"><Drawing/></svg>
}
