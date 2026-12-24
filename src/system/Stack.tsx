import { memo, type ReactNode } from 'react'
import { levels } from './levels'

// The drawing and the HTML labels use the same vertical coordinates.
export const height = 810
export const axis = (i: number) => 106 + 99 * i
const slope = 0.36
const rows = (n: number, draw: (i: number) => ReactNode) => Array.from({ length: n }, (_, i) => draw(i))
const point = (u: number, v: number, z: number) => `${u - v},${(u + v - 240) * slope - z}`
const plane = (z: number) => `matrix(1 ${slope} -1 ${slope} 0 ${-240 * slope - z})`

function Box({ x = 0, y = 0, w = 240, d = 240, z = 0, h = 8, top, left, right, children }: {
  x?: number; y?: number; w?: number; d?: number; z?: number; h?: number
  top: string; left: string; right: string; children?: ReactNode
}) {
  const face = (u: number, v: number) => [
    point(u, v, z), point(x + w, y + d, z), point(x + w, y + d, z - h), point(u, v, z - h),
  ].join(' ')
  return <g>
    <polygon points={face(x, y + d)} fill={left} />
    <polygon points={face(x + w, y)} fill={right} />
    <g transform={plane(z)}>
      <rect x={x} y={y} width={w} height={d} fill={top} stroke="white" strokeOpacity=".65" strokeWidth=".9" />
      {children}
    </g>
  </g>
}

const finishes: Record<string, string[]> = {
  glass: ['#edf8ff', '#c0d9ff', '#f6fbff', '#d3e5ff'],
  steel: ['#5576ae', '#bcdaff', '#7496c3', '#ddeeff', '#5375ad'],
  ceramic: ['#36558f', '#132641', '#09152e', '#293e69'],
  chrome: ['#f4f9ff','#9eb5da','#eefaff','#c7d6ea'],
  azure: ['#234aff', '#369bff', '#123de2'],
  die: ['#0a1945', '#214182', '#101d54'],
  copper: ['#bc6a36', '#ffcb90', '#f9a64e', '#ffdfb9', '#dd8846'],
  wafer: ['#394375','#566de5','#81c6ff','#76e7f6','#bbcaff','#d7bdfb','#7c85ff','#4553a2','#7c97d5'],
  rim: ['#313b67','#97b7f5','#e3f6ff','#8bb8fc','#395183','#6278b8','#d3eaff','#3e5186'],
}

function Materials() {
  return <defs>
    {Object.entries(finishes).map(([name, colors]) =>
      <linearGradient id={name} key={name} x2="100%" y2={name === 'rim' ? '0%' : '35%'}>
        {colors.map((stopColor, i) => <stop key={i} offset={i / (colors.length - 1)} stopColor={stopColor} />)}
      </linearGradient>)}
    <pattern id="micro" width="4" height="5" patternUnits="userSpaceOnUse">
      <rect width="3.4" height="4" fill="#a8e5ff" opacity=".4" />
      <path d="M0 2h3" stroke="white" opacity=".7" strokeWidth=".6" />
    </pattern>
    <pattern id="dies" width="26" height="23" patternUnits="userSpaceOnUse">
      <rect width="26" height="23" fill="none" stroke="#33316a" strokeWidth="1.4" />
      <rect x="1" y="1" width="24" height="21" fill="none" stroke="white" opacity=".8" />
      <path d="M3 3h10v11H3zM15 3h8v17h-8zM3 16h10v4H3z" fill="#19356b" opacity=".24" />
    </pattern>
    <pattern id="pads" width="8" height="8" patternUnits="userSpaceOnUse">
      <rect x="1" y="1" width="5" height="5" fill="#f5bc63" stroke="#fff9c8" strokeWidth="1" />
    </pattern>
    <radialGradient id="shade">
      <stop stopColor="#081940" stopOpacity=".58"/><stop offset="1" stopColor="#0d225e" stopOpacity="0"/>
    </radialGradient>
    <filter id="blur" x="-30%" y="-50%" width="160%" height="200%">
      <feGaussianBlur stdDeviation="7"/>
    </filter>
  </defs>
}

function Software() {
  return <Box top="url(#glass)" left="#91b6ed" right="#6393da" h={6}>
    <rect x="6" y="6" width="228" height="228" fill="#ecf6ff" stroke="#87aeef" strokeWidth="2"/>
    <path fill="#6c99ea" d="M6 6h228v26H6z"/>
    {[16,26,36].map(x => <circle key={x} cx={x} cy="19" r="3.2" fill="white"/>)}
    <rect x="150" y="16" width="72" height="5" rx="2.5" fill="#d7eaff"/>
    <path d="M35 32v202" stroke="#b4cdef" strokeWidth="1.5" />
    {rows(12,i => <g key={i} transform={`translate(0 ${42+i*16})`}>
      <rect x="16" y="0" width="10" height="6" fill="#9bbdec"/>
      <rect x={46 + (i % 4) * 9} y="0" width={[28,38,18,25][i%4]} height="6.5" rx="2" fill={i%3===0 ? '#4c72eb' : '#779ee4'}/>
      <rect x={[82,102,91,107][i%4]} y="0" width={i%2===0 ? 26 : 18} height="6.5" rx="2" fill={i%3===1 ? '#9778eb' : '#59bbdf'}/>
      {(i<3 || i>8) && <rect x="134" y="0" width={i%3===1 ? 68 : 45} height="6" rx="2" fill="#a6c2eb"/>}
    </g>)}
    <rect x="128" y="83" width="96" height="96" rx="14" fill="url(#azure)"/>
    <path d="M155 114l-13 17 13 17m41-34 13 17-13 17m-15-41-12 48" stroke="white" strokeWidth="8" fill="none" strokeLinejoin="round"/>
  </Box>
}

function Architecture() {
  const blocks = [
    [29,28,54,60],[88,28,54,60],[147,28,62,60],
    [29,94,52,62],[88,94,64,62],[159,94,50,62],
    [29,162,123,45],[159,162,50,45],
  ]
  return <>
    <Box top="url(#ceramic)" left="#132147" right="#060e29" h={13}>
      <rect x="5" y="5" width="230" height="230" fill="url(#pads)" />
      <rect x="15" y="15" width="210" height="210" fill="#526990" stroke="#adcff9" strokeWidth="2"/>
    </Box>
    {rows(29, i => <g key={i} transform={`translate(${i*8},${i*8*slope})`}>
      <path d="M-236 2l5 1.8v7L-236 9Z" fill="url(#copper)" />
      <path d="M236 2l-5 1.8v7L236 9Z" fill="url(#copper)" transform={`translate(${-i*16} 0)`}/>
    </g>)}
    <Box x={23} y={23} w={192} d={190} h={6} z={6} top="url(#die)" left="#4773e5" right="#112e76"/>
    {blocks.map(([x,y,w,d],i) => <Box key={i} {...{x,y,w,d}} z={i===4 ? 23 : 14} h={i===4 ? 17 : 8} top={i===6?'#89a7ff':'url(#azure)'} left="#1d38ae" right="#0c1b60">
      {i===6 ? <text x={x+w/2} y={y+d/2+7} fontSize="23" textAnchor="middle" fontWeight="bold" fill="#0d3186">CPU</text>
        : <rect x={x+3} y={y+3} width={w-6} height={d-6} fill="url(#micro)" stroke="#cfeeff" strokeWidth=".7"/>}
      {i!==6 && rows(3,j => <path key={j} d={`M${x+3+(j+1)*(w-6)/4} ${y+3}v${d-6}`} stroke="#002279" strokeOpacity=".65" strokeWidth="2"/>)}
    </Box>)}
  </>
}

function Logic() {
  return <Box top="url(#glass)" left="url(#steel)" right="#527cc7">
    <rect x="5" y="5" width="230" height="230" fill="#e8f3ff" stroke="#8babdd" strokeWidth="2"/>
    {rows(3,i => <g key={i} transform={`translate(0 ${i*72+11})`} stroke="#235ebe" fill="none" strokeWidth="2.6">
      <path d="M14 22h34m-34 22h34m35-11h18V16h49M14 62h115V50h21M187 32h37"/>
      <path d="M48 12h14a21 21 0 0 1 0 42H48Z" fill="#8dc0ff"/>
      <path d="M145 11q15 20 0 43Q176 54 187 32Q176 11 145 11Z" fill="#668bff"/>
      {[22,44,62,32].map((y,j) => <circle key={y} cx={j===3 ? 224 : 14} cy={y} r="3.6" fill="#2266cd"/>)}
    </g>)}
  </Box>
}

function Circuit() {
  return <Box h={9} top="url(#die)" left="#284478" right="#142952">
    <rect width="240" height="240" fill="url(#micro)" opacity=".22"/>
    <rect x="5" y="5" width="230" height="230" fill="none" stroke="#7aafff" strokeWidth="1.5"/>
    {[0,106].map(y => <g key={y} transform={`translate(0 ${y})`}>
      <g fill="none" stroke="#a0efff" strokeWidth="3">
        <path d="M22 51h61m-9 34H46v28h128V68m-32 0h76" />
        <path d="M75 27v82l72-41Z" stroke="#d2f5ff" fill="#2a64c8"/>
        <path d="M81 51h14m-7-7v14m-7 27h14" stroke="white"/>
      </g>
      {[22,174,218].map(x => <circle key={x} cx={x} cy={x===22 ? 51 : 68} r="5.5" stroke="#fff6c9" fill="#ffbb67"/>)}
    </g>)}
  </Box>
}
function Layout() {
  return <Box top="#454094" left="#49448d" right="#2b276b" h={7}>
    <rect x="4" y="4" width="232" height="232" fill="url(#micro)" opacity=".5"/>
    {rows(13, i => <g key={i} strokeWidth={i%3===0 ? 4 : 2} fill="none">
      <path d={`M${i*18+9} 6v${i%2===0 ? 46 : 80}h10V160h-9v72`} stroke={i%3===0 ? '#38ecdd' : '#826af2'}/>
      <path d={`M7 ${i*17+8}h${32+i*3}v12h${44+i*4}v-10H233`} stroke={i%4===1 ? '#ffc663' : '#e6c5ff'}/>
      <path d={`M7 ${i*17+16}h30m${95+i*2} 3H233`} stroke="#bc70ff"/>
      <rect x={i*18+7} y={i*17+10} width="8" height="8" stroke="#eaffff" fill="#52dee1"/>
    </g>)}
    {rows(4, i => <g key={i} transform={`translate(${i*54+15},166)`}>
      <rect width="40" height="46" fill="#362c86" stroke="#ffb854" strokeWidth="2" />
      {rows(4,j => <rect key={j} x={5+j*8} y="5" width="4" height="36" fill="#75e8ff"/>)}
    </g>)}
  </Box>
}

function Device() {
  return <>
    <Box top="url(#chrome)" left="url(#steel)" right="#667da8" h={22}/>
    <Box top="#ecf6ff" left="#c5d8f2" right="#9eb4cc" h={6} z={4}>
      <rect x="5" y="5" width="230" height="230" fill="url(#glass)" stroke="white" />
    </Box>
    {[25,145].map((x, i) => <g key={x}>
      <Box x={x} y={30} w={70} d={210} top="#93b6fc" left="#396ed6" right="#275eaa" z={5} h={14}/>
      {[60,122,184].map(y =>
        <Box key={y} x={x+16} y={y} w={37} d={32} z={26} h={21} top="url(#chrome)" left="url(#steel)" right="#61749a"/>)}
      <Box x={x+7} y={40} w={55} d={186} z={34} h={8} top="url(#copper)" left={i ? '#d38a43' : '#dc9953'} right="#a7632e" />
    </g>)}
    <Box x={101} y={23} w={38} d={217} z={9} h={4} top="white" left="#c4e2ff" right="#ccdff9"/>
    <Box x={104} y={27} w={32} d={213} z={30} h={21} top="url(#azure)" left="#1c4dbb" right="#143990"/>
  </>
}

function Wafer() {
  return <>
    <ellipse cy="20" rx="240" ry="76" fill="#163880" opacity=".25" filter="url(#blur)"/>
    <path d="M-250 0a250 90 0 0 0 500 0v7a250 90 0 0 1-500 0Z" fill="url(#rim)"/>
    <ellipse rx="250" ry="90" fill="url(#wafer)" stroke="#e2f5ff" strokeWidth="2"/>
    <g transform={plane(0)}>
      <circle cx="120" cy="120" r="173" fill="url(#dies)" stroke="white" strokeWidth="2" />
    </g>
    <path d="M-10 90q10-8 20 0q-10 1-20 0" fill="#dcefff"/>
  </>
}

const art = [Software, Architecture, Logic, Circuit, Layout, Device, Wafer]
const Surface = memo(function Surface({ index }: { index: number }) {
  const Artwork = art[index]
  return <>
    <Artwork />
    {index > 0 && <ellipse rx="195" ry="66" cy="-24" fill="url(#shade)" pointerEvents="none" />}
  </>
})

export function Stack({ active, hover, select, highlight, connected }: {
  active: number; hover: number | null; select: (index: number) => void; highlight: (index: number | null) => void
  connected: number[]
}) {
  return <svg viewBox={`-275 0 550 ${height}`} preserveAspectRatio="none" className="stack" aria-hidden="true">
    <Materials />
    {[-240,240,0].map(x =>
      <path key={x} d={`M${x} ${axis(0) - (x === 0 ? 86 : 0)}v594`} stroke="#93a9cb" strokeDasharray="4 4" fill="none"/>)}
    {levels.map((_,i) => {
      const shape = i === 6 ? <ellipse rx="260" ry="96"/> : <path d="M0 -94 258 0 0 94 -258 0Z"/>
      return <g key={i} transform={`translate(0 ${axis(i)})`}>
        <g className={`surface${i === active ? ' selected' : ''}${i === hover ? ' hovering' : ''}`}
          onClick={() => select(i)} onMouseEnter={() => highlight(i)} onMouseLeave={() => highlight(null)}>
          <g className="halo" stroke="#316aff" strokeWidth="2" fill="#6b9dfa" fillOpacity=".25"
            transform={`translate(0 ${[6,13,8,9,7,22,7][i]})`}>{shape}</g>
          <Surface index={i} />
        </g>
      </g>
    }).reverse()}
    <g fill="none" stroke="#2455e7" strokeWidth="2.5" strokeLinecap="round" pointerEvents="none">
      {[...new Set(connected)].map(index => {
        const gap = Math.abs(index-active)
        if (gap>1 && index!==hover) return null
        const end = gap*99-17
        return <g key={index} transform={`translate(-245 ${axis(active)}) scale(1 ${index < active ? -1 : 1})`}>
          <path d={gap===1 ? `M0 16V${end}` : `M0 16C-30 45 -30 ${end-30} 0 ${end}`} strokeDasharray="5 6"/>
          <path d={`M-6 ${end-7}l6 7 6-7`}/>
        </g>
      })}
    </g>
  </svg>
}
