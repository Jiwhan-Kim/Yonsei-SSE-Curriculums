import { Circuit, Layout, Device, type Part } from './Inverter'
import { useSignals } from './Signals'
import type { ReactNode, RefObject } from 'react'

export function Code() {
  return <g fontFamily="Consolas, monospace" fontSize="16" fontWeight="bold" fill="#182949">
    <rect x="22" y="20" width="356" height="104" fill="#172747" rx="8" />
    <g fill="#eff6ff">
      <text x="46" y="51"><tspan fill="#8ad8ff">int</tspan> sum(int a, int b) {'{'}</text>
      <text x="82" y="77"><tspan fill="#cfadff">return</tspan> a + b;</text>
      <text x="46" y="103">{'}'}</text>
    </g>
    <path d="M200 124v23m-6-6 6 6 6-6" fill="none" stroke="#3164ef" strokeWidth="2" />
    <rect x="22" y="154" width="356" height="46" fill="#e3ecff" rx="8" stroke="#aac4ff"/>
    <text x="46" y="183"><tspan fill="#1b54e9">add</tspan> a0, a0, a1</text>
    <text x="287" y="183" fill="#1b54e9">ret</text>
  </g>
}

function Block({ x, y, w, h, text, fill = '#fff', stroke = '#94a8cb' }: {
  x: number; y: number; w: number; h: number; text: string; fill?: string; stroke?: string
}) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="5" fill={fill} stroke={stroke} strokeWidth="1.3" />
    <text x={x+w/2} y={y+h/2+5} textAnchor="middle">{text}</text>
  </g>
}

export function Architecture({ highlight }: { highlight?: 'alu' | 'adc' }) {
  return <g textAnchor="middle">
    <rect x="20" y="15" width="203" height="75" rx="8" fill="#2857e8" stroke="#1640b9"/>
    <text x="121" y="39" fill="white" fontWeight="700" fontSize="16">CPU</text>
    <Block x={32} y={49} w={62} h={30} text="ALU" stroke="#bdceff" />
    <Block x={122} y={49} w={89} h={30} text="레지스터" fill="#dceaff" stroke="#bdceff"/>
    <path d="M121 64H95m6-6-6 6 6 6" fill="none" stroke="#fff" strokeWidth="2"/>
    <Block x={242} y={15} w={138} h={75} text="메모리" fill="#e5edff" stroke="#8caef8" />
    <Block x={20} y={113} w={360} h={27} text="시스템 버스" fill="#e0e9fb" stroke="#a0b5df"/>
    <Block x={20} y={160} w={78} h={42} text="센서" />
    <Block x={126} y={160} w={80} h={42} text="ADC" fill="#e2ecff" stroke="#97b5f7"/>
    <Block x={242} y={160} w={138} h={42} text="입출력 제어" fill="#e2ecff" stroke="#97b5f7"/>
    {highlight === 'alu' && <rect x="30" y="47" width="66" height="34" rx="6" fill="none" stroke="#ffc665" strokeWidth="4"/>}
    {highlight === 'adc' && <rect x="16" y="156" width="194" height="50" rx="8" fill="none" stroke="#d96723" strokeWidth="3" strokeDasharray="6 3"/>}
    <g fill="none" strokeWidth="2" strokeLinejoin="round">
      <path d="M311 91v21m-5-16 5-5 5 5m-10 11 5 5 5-5m-5 34v19m-5-5 5 5 5-5" stroke="#839cc7"/>
      <path d="M98 181h27m-6-6 6 6-6 6M166 160v-19m-6 6 6-6 6 6M166 113V90m-6 6 6-6 6 6" stroke="#2058eb"/>
    </g>
  </g>
}

export function Adder({ a, b }: { a: boolean; b: boolean }) {
  return <g>
    <g strokeWidth="2.5" fill="none">
      <path d="M60 45h116M84 45v94h86" stroke={a ? '#245cff' : '#95a4c1'}/>
      <path d="M60 170h110m-40 0V76h46" stroke={b ? '#245cff' : '#95a4c1'}/>
      <path d="M243 60h74" stroke={a !== b ? '#245cff' : '#95a4c1'}/>
      <path d="M243 155h74" stroke={a && b ? '#245cff' : '#95a4c1'}/>
    </g>
    <circle cx="84" cy="45" r="4" fill={a ? '#245cff' : '#95a4c1'}/>
    <circle cx="130" cy="170" r="4" fill={b ? '#245cff' : '#95a4c1'}/>
    <g fill="#e1ebff" stroke="#2458eb" strokeWidth="2">
      <path d="M164 29Q191 61 164 92Q224 92 245 60Q224 29 164 29ZM155 29Q182 61 155 92" />
      <path d="M168 124h45a31 31 0 0 1 0 62h-45z"/>
    </g>
    <g textAnchor="middle" fontSize="13">
      <text x="206" y="65">XOR</text><text x="203" y="160">AND</text>
    </g>
    <Block x={6} y={28} w={54} h={34} text={`A  ${+a}`} />
    <Block x={6} y={153} w={54} h={34} text={`B  ${+b}`} />
    <Block x={302} y={43} w={91} h={34} text={`합  ${+(a!==b)}`} />
    <Block x={302} y={138} w={91} h={34} text={`올림  ${+(a&&b)}`} />
  </g>
}

export function AnalogCircuit() {
  return <g textAnchor="middle">
    <path d="M104 81h48m85 27h62m-28 0v76H127v-50h25" stroke="#1c5dea" fill="none" strokeWidth="2.5"/>
    <path d="M151 48v119l95-59Z" stroke="#2456d5" fill="#d5e3ff" strokeWidth="2" />
    <text x="169" y="88" fontSize="22">+</text><text x="169" y="141" fontSize="22">−</text>
    <text x="192" y="113" fontSize="12">OP AMP</text>
    <circle cx="271" cy="108" r="4" fill="#1648cc"/>
    <Block x={8} y={62} w={96} h={38} text="센서" />
    <Block x={299} y={89} w={93} h={38} text="ADC" />
    <text x="57" y="129" fill="#2354d0">1.2 V</text><text x="344" y="73" fill="#2354d0">1.2 V</text>
    <text x="198" y="205" fontSize="13">음의 피드백</text>
  </g>
}

export function AnalogLayout() {
  return <g textAnchor="middle">
    <rect x="39" y="20" width="322" height="180" rx="6" fill="#dee7ff" stroke="#7e9ccc" strokeDasharray="4 3"/>
    {[0,1,2,3].map(i => <g key={i} transform={`translate(${i%2*144+63} ${Math.floor(i/2)*88+31})`}>
      <rect width="130" height="70" rx="4" fill={i===0 || i===3 ? '#265be7' : '#6952ab'}/>
      {[10,25,99,114].map(x => <rect key={x} x={x} y="8" width="6" height="54" fill="#ffffff75"/>)}
      <text x="65" y="42" fontSize="20" fill="white">{['A₁','B₁','B₂','A₂'][i]}</text>
    </g>)}
    <path d="M18 110h364M200 8v204" stroke="#243a76" strokeDasharray="3 3"/>
    <circle cx="200" cy="110" r="4" fill="#243a76"/>
  </g>
}

export function Process() {
  return <g textAnchor="middle">
    {['노광', '현상', '식각 후 감광막 제거'].map((label,i) => <g key={i} transform={`translate(${i*139+6} 0)`}>
      <rect width="110" y="128" height="37" fill="#bacbec" />
      <rect width="110" y="123" height="5" fill="#e5bd61" />
      <rect x={i===2 ? 35 : 0} y="99" width={i===2 ? 40 : 110} height="24" fill="#e97851"/>
      {i<2 && <rect x="35" y="77" width="40" height="22" fill="#7964be"/>}
      {i===0 && <>
        <path d="M0 88h35m40 0h35" stroke="#c7bdf1" strokeWidth="22"/>
        <path d="M35 50h40" stroke="#1d3563" strokeWidth="9"/>
        {[9,25,85,101].map(x => <path key={x} transform={`translate(${x},0)`} d="M0 18v51m-4-6 4 6 4-6" fill="none" stroke="#cb780e" strokeWidth="2" />)}
      </>}
      <text x="55" y="151" fill="#1e365c">Si</text>
      <text x="55" y="190" fontSize="13">{label}</text>
      {i<2 && <path d="M118 111h12m-6-6 6 6-6 6" stroke="#7089b9" strokeWidth="2" fill="none"/>}
    </g>)}
  </g>
}

interface FigureProps {
  id: string
  analog: boolean
  pick?: (part: Part) => void
  caption: string
  dialog: RefObject<HTMLDialogElement | null>
  expand: ReactNode
  close: ReactNode
}

export function Figure({ id, analog, caption, dialog, expand, close, pick }: FigureProps) {
  const signals = useSignals()
  const { a, b, high } = signals
  function toggle(label: string, bit: 'a' | 'b' | 'high') {
    const value = signals[bit]
    return <button aria-pressed={value} onClick={() => signals.flip(bit)}>
      {label} <b>{id === 'device' ? (value ? '높음' : '낮음') : +value}</b>
    </button>
  }
  const controls = id === 'logic' ? <>{toggle('입력 A','a')}{toggle('입력 B','b')}</>
    : id === 'circuit' && !analog ? toggle('입력','high')
    : id === 'device' ? toggle('게이트 전압','high') : null
  const result = id === 'logic' ? `합 ${+(a!==b)}, 자리올림 ${+(a&&b)}`
    : id === 'circuit' ? `출력 ${+!high}` : high ? '채널 형성' : '채널 없음'
  const drawing = <div className="diagram">
    <svg viewBox="0 0 400 220" role="img" aria-label={caption}>
      {id === 'software' && <Code/>}
      {id === 'architecture' && <Architecture/>}
      {id === 'logic' && <Adder a={a} b={b}/>}
      {id === 'circuit' && (analog ? <AnalogCircuit/> : <Circuit high={high} pick={pick}/>)}
      {id === 'layout' && (analog ? <AnalogLayout/> : <Layout pick={pick}/>)}
      {id === 'device' && <Device high={high} pick={pick}/>}
      {id === 'process' && <Process/>}
    </svg>
    {controls && <div className="toggles">{controls}<span className="sr-only" role="status">{result}</span></div>}
  </div>
  return <>
    <figure>
      {drawing}
      <figcaption>{caption}{expand}</figcaption>
    </figure>
    <dialog ref={dialog} aria-label={caption} onClick={e => { if(e.target === e.currentTarget) dialog.current?.close() }}>
      <div className="dialog-body">
        <div className="dialog-title">{caption}{close}</div>
        {drawing}
      </div>
    </dialog>
  </>
}
