export const parts = {
  nmos: { name: 'NMOS', color: '#007965' },
  pmos: { name: 'PMOS', color: '#8046ba' },
  input: { name: '입력', color: '#c54524' },
  output: { name: '출력', color: '#2157d9' },
}
export type Part = keyof typeof parts
interface Drawing {
  focus?: Part
  pick?: (part: Part) => void
}

const ink = '#314869'
const metal = '#6c91e4'
const gate = '#e97851'

// The controls outside the SVG provide keyboard equivalents for the hotspots.
function spot(pick: Drawing['pick'], id: Part) {
  return pick ? { className: 'spot', 'data-part': id, onClick: () => pick(id) } : {}
}

export function Circuit({ high, focus, pick }: Drawing & { high: boolean }) {
  const input = focus === 'input' ? parts.input.color : ink
  const output = focus === 'output' ? parts.output.color : ink
  return <g textAnchor="middle" fontSize="16">
    <path d="M201 25v21m-17-21h34M201 175v19m-17 0h34m-28 6h22m-16 6h10" stroke={ink} strokeWidth="2.5"/>
    <text x="201" y="17">VDD</text>
    <g {...spot(pick,'input')}>
      <path d="M82 110h39m34-47h-34v94h46" fill="none" stroke={input} strokeWidth={focus==='input' ? 5 : 2.5}/>
      <circle cx="121" cy="110" r="4" fill={input}/>
      <rect x="5" y="92" width="79" height="36" rx="6" fill="#fff" stroke={input} strokeWidth="1.5"/>
      <text x="44" y="116" fill={input}>입력 {+high}</text>
    </g>
    <g {...spot(pick,'output')}>
      <path d="M201 80v60m0-30h113" stroke={output} strokeWidth={focus==='output' ? 5 : 2.5}/>
      <circle cx="201" cy="110" r="4" fill={output}/>
      <rect x="312" y="92" width="82" height="36" rx="6" fill="#fff" stroke={output} strokeWidth="1.5"/>
      <text x="353" y="116" fill={output}>출력 {+!high}</text>
    </g>
    {(['pmos','nmos'] as const).map(id => {
      const p = id === 'pmos'
      const on = p ? !high : high
      const selected = focus === id
      const color = parts[id].color
      const line = selected || on ? color : '#70809a'
      return <g key={id} transform={p ? 'translate(0 63)' : 'translate(0 157)'} {...spot(pick,id)}>
        <rect x="143" y="-29" width="169" height="58" rx="9" fill={selected ? color : 'transparent'} fillOpacity=".09"
          stroke={selected ? color : 'none'} strokeWidth="2" strokeDasharray="5 3"/>
        <path d="M201-18h-24v36h24m-34-39v42" stroke={line} strokeWidth={selected ? 4.5 : 3} fill="none"/>
        {p && <circle cx="161" cy="0" r="6" stroke={line} strokeWidth="3" fill="#fff"/>}
        <text x="261" y="-1" fill={line} fontWeight="700">{parts[id].name}</text>
        <text x="261" y="17" fontSize="13" fill={line}>{on ? 'ON' : 'OFF'}</text>
      </g>
    })}
  </g>
}

function Contact({ x,y }: { x: number; y: number }) {
  return <rect x={x-6} y={y-6} width="12" height="12" fill="#182e51" stroke="white" strokeWidth="1.6"/>
}

export function Layout({ focus, pick, step = 4 }: Drawing & { step?: number }) {
  const cut = focus === 'pmos' ? 61 : 158
  const trace = focus === 'output' ? parts.output.color : metal
  return <g textAnchor="middle" fontSize="15">
    <rect x="81" y="32" width="224" height="59" fill="#eee9ff" stroke="#8467bd" strokeDasharray="5 3"/>
    {(['pmos','nmos'] as const).map((id,i) =>
      <g key={id} transform={`translate(0 ${i===0 ? 61 : 158})`} {...spot(pick,id)}>
        <rect x="92" y="-19" width="202" height="38" fill={i===0 ? '#d1b3ee' : '#8ed8c1'} stroke={parts[id].color} strokeWidth="1.5"/>
        <text x="352" y="5" fill={parts[id].color}>{step===1 ? (i===0 ? 'pMOS용' : 'nMOS용') : parts[id].name}</text>
      </g>)}
    {step>=2 && <g {...spot(pick,'input')}>
      <path d="M180 27h26v164h-26V119H66v-18h114Z" fill={focus==='input' ? parts.input.color : gate} fillOpacity=".92"/>
      {step===4 && <path d="M53 110h41" stroke={metal} strokeWidth="19"/>}
      {step>=3 && <Contact x={83} y={110}/>}
      <text x="27" y="115" fill={parts.input.color}>입력</text>
    </g>}
    {step===4 && <g>
      <path d="M76 15h229M119 15v46m0 97v47m-43 0h229" stroke={metal} strokeWidth="17"/>
      <text x="42" y="20">VDD</text><text x="42" y="210">GND</text>
    </g>}
    {step>=3 && <>
      <Contact x={119} y={61}/><Contact x={119} y={158}/>
      <g {...spot(pick,'output')}>
        {step===4 && <>
          <path d="M267 61v97m0-48h69" fill="none" stroke={trace} strokeWidth="19"/>
          <text x="368" y="115" fill={trace}>출력</text>
        </>}
        <Contact x={267} y={61}/><Contact x={267} y={158}/>
      </g>
    </>}
    {focus && <g pointerEvents="none">
      <path d={`M58 ${cut}h264`} stroke="#122c54" strokeWidth="1.7" strokeDasharray="5 4"/>
      <text x="46" y={cut+5}>A</text><text x="315" y={cut-8}>A′</text>
      {step>=2 && (focus==='nmos'||focus==='pmos') &&
        <rect x="175" y={cut-24} width="36" height="48" rx="4" fill="none" stroke={parts[focus].color} strokeWidth="4"/>}
    </g>}
    {step>=2 && (['pmos','nmos'] as const).map((id,i) =>
      <rect key={id} x="171" y={i===0 ? 39 : 136} width="44" height="44" fill="transparent" {...spot(pick,id)}/>)}
  </g>
}

export function Device({ high, focus, pick }: Drawing & { high: boolean }) {
  const p = focus === 'pmos'
  const on = p ? !high : high
  const color = p ? parts.pmos.color : parts.nmos.color
  const dopant = p ? 'p+' : 'n+'
  return <g textAnchor="middle" fontSize="16">
    <rect x="20" y="100" width="360" height="105" fill={p ? '#eae2fc' : '#dfe9ff'} stroke="#94a9cb"/>
    <text x="200" y="186">{p ? 'n형 웰' : 'p형 실리콘 기판'}</text>
    {['소스','드레인'].map((name,i) => {
      const out = i===1 && focus==='output'
      return <g key={name} transform={`translate(${44+i*205} 0)`} {...(i===1 ? spot(pick,'output') : {})}>
        <path d="M0 100h107v25q0 16-16 16H16q-16 0-16-16Z" fill={out ? parts.output.color : color}/>
        <rect x="31" y="68" width="45" height="32" fill={out ? parts.output.color : '#96a7c4'}/>
        <text x="54" y="59" fill={out ? parts.output.color : ink}>{name}</text>
        <text x="54" y="126" fill="white">{dopant}</text>
      </g>
    })}
    <g {...spot(pick,'input')}>
      <rect x="149" y="91" width="102" height="9" fill="#e5bd61"/>
      <path d="M200 22V50" stroke={parts.input.color} strokeWidth="3"/>
      <rect x="151" y="49" width="98" height="42" fill={focus==='input' ? parts.input.color : gate}/>
      <text x="200" y="76" fill={focus==='input' ? 'white' : '#172942'}>게이트</text>
    </g>
    {focus && <><text x="27" y="91">A</text><text x="373" y="91">A′</text></>}
    <g {...spot(pick, p ? 'pmos' : 'nmos')}>
      {on && <><path d="M151 106h98" stroke={color} strokeWidth="12"/>
        {[161,177,193,209,225,241].map(x => <circle key={x} cx={x} cy="106" r="2.8" fill="white"/>)}</>}
      <text x="200" y="135" fontSize="14" fill={color}>{on ? '채널 형성' : '채널 없음'}</text>
    </g>
  </g>
}
