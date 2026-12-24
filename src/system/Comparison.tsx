import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Adder, AnalogCircuit, AnalogLayout, Architecture, Code, Process } from './Figure'
import { Circuit, Device, Layout, parts, type Part } from './Inverter'
import { levelIndex, topics, type Edge } from './connections'
import { levels, type LevelId } from './levels'
import { useSignals } from './Signals'

function Panel({ level, title, children, note }: {
  level: LevelId; title: string; children: ReactNode; note: string
}) {
  const i = levelIndex(level)
  return <section className="compare-panel">
    <h3><span>0{i+1}</span>{levels[i].title}</h3>
    <div className="diagram">
      <svg viewBox="0 0 400 220" role="img" aria-label={title}>{children}</svg>
    </div>
    <div className="panel-note"><strong>{title}</strong><p>{note}</p></div>
  </section>
}

const stages = [
  ['활성 영역', '위쪽은 n형 웰 안의 PMOS용 영역, 아래쪽은 p형 기판의 NMOS용 영역입니다.'],
  ['게이트', '주황색 게이트가 활성 영역을 가로지르는 두 곳이 트랜지스터 자리입니다. 게이트 양옆은 소스와 드레인이 됩니다.'],
  ['콘택트', '검은 사각형은 게이트와 소스·드레인을 위쪽 금속 배선에 연결할 접점입니다.'],
  ['금속 배선', '파란 금속선이 왼쪽 소스를 각각 VDD와 GND에 연결하고, 오른쪽 드레인 두 개를 하나의 출력으로 묶습니다.'],
]

function Bit({ name, value, toggle }: { name: string; value: boolean; toggle: () => void }) {
  return <button className="bit" aria-pressed={value} onClick={toggle}>{name}<b>{+value}</b></button>
}

function InverterComparison({ fromDevice }: { fromDevice: boolean }) {
  const [focus, setFocus] = useState<Part>(() => Object.hasOwn(parts, history.state?.part) ? history.state.part : 'nmos')
  const { high, flip } = useSignals()
  const [step, setStep] = useState(fromDevice && focus==='nmos' ? 2 : 4)
  const p = focus==='pmos'
  const transistor = p ? 'PMOS' : 'NMOS'
  const on = p ? !high : high
  function pick(part: Part) {
    setFocus(part)
    setStep(previous => part==='input' || part==='output' ? 4 : Math.max(2, previous))
  }
  const linked = { focus, pick }
  const circuit = {
    nmos: '아래쪽 NMOS가 켜지면 출력이 GND에 연결되어 0이 됩니다.',
    pmos: '위쪽 PMOS가 켜지면 출력이 VDD에 연결되어 1이 됩니다.',
    input: '입력 신호 하나가 두 트랜지스터의 게이트에 동시에 걸립니다.',
    output: '두 드레인이 만나는 점이 출력입니다. 입력과 반대인 값이 나옵니다.',
  }
  const layout = {
    nmos: '아래쪽 활성 영역과 게이트가 교차합니다. 소스에서 드레인으로 그은 선을 따라 자릅니다.',
    pmos: '위쪽 n형 웰 안에 있는 활성 영역과 게이트가 교차합니다. A–A′를 따라 단면을 봅니다.',
    input: '왼쪽 금속선이 검은 접점을 통해 주황색 게이트 선에 연결됩니다. 두 교차점 모두 같은 입력을 받습니다.',
    output: '오른쪽의 파란 금속선이 검은 접점 두 개를 통해 PMOS와 NMOS의 드레인을 잇습니다.',
  }
  const device = {
    nmos: 'p형 기판의 두 n+ 영역 사이에서 게이트 전압이 전자 채널을 제어합니다.',
    pmos: 'n형 웰의 두 p+ 영역 사이에서 게이트 전압이 정공 채널을 제어합니다.',
    input: 'NMOS의 게이트와 실리콘 사이에는 얇은 절연막이 있습니다. 게이트 전압이 아래의 채널을 제어합니다.',
    output: 'NMOS의 오른쪽 n+ 영역이 드레인입니다. 그 위의 접점이 출력 금속선으로 이어집니다.',
  }
  return <>
    <div className="compare-controls">
      <div role="group" aria-label="같은 부분 찾기" className="part-selector">
        {(Object.keys(parts) as Part[]).map(id => <button key={id} onClick={() => pick(id)} aria-pressed={id===focus}>
          <i style={{ backgroundColor: parts[id].color }}/>{parts[id].name}
        </button>)}
      </div>
      <div className="bit-readout">
        <Bit name="입력" value={high} toggle={() => flip('high')}/>
        <span aria-hidden="true">→</span><span role="status">출력 {+!high}</span>
      </div>
    </div>
    <div className="panel-row inverter-row">
      <Panel level="circuit" title={`${parts[focus].name} · CMOS 인버터`} note={circuit[focus]}>
        <Circuit {...linked} high={high}/>
      </Panel>
      <Panel level="layout" title={step===1 ? '트랜지스터를 놓을 자리' : `${parts[focus].name} · 위에서 본 모습`}
        note={step===1 ? '먼저 두 활성 영역을 정합니다. 게이트를 겹쳐 보면 각각의 트랜지스터 위치가 드러납니다.' : layout[focus]}>
        <Layout {...linked} step={step}/>
      </Panel>
      <Panel level="device" title={`${transistor} 단면 A–A′ · 채널 ${on ? '형성' : '없음'}`} note={device[focus]}>
        <Device {...linked} high={high}/>
      </Panel>
    <section className="build-up">
      <div className="build-steps">
        <h3>레이아웃 겹쳐 보기</h3>
        <div role="group" aria-label="표시할 레이아웃 단계">
          {stages.map(([name], i) => <button key={name} aria-pressed={step===i+1} onClick={() => {
            setStep(i+1)
            if (i<3 && (focus==='input'||focus==='output')) setFocus('nmos')
          }}><span>{i+1}</span>{name}</button>)}
        </div>
      </div>
      <p aria-live="polite">{stages[step-1][1]}</p>
    </section>
    </div>
  </>
}

function Nand({a,b}: { a: boolean; b: boolean }) {
  return <g textAnchor="middle" fontSize="18">
    <path d="M62 79h64M62 141h64M272 110h71" stroke="#3859bc" strokeWidth="3"/>
    <path d="M126 45h63a65 65 0 0 1 0 130h-63z" fill="#e2eaff" stroke="#2654d5" strokeWidth="3"/>
    <circle cx="263" cy="110" r="9" fill="white" stroke="#2654d5" strokeWidth="3"/>
    <text x="35" y="85">A {+a}</text><text x="35" y="147">B {+b}</text>
    <text x="186" y="116">NAND</text><text x="357" y="116">{+!(a&&b)}</text>
  </g>
}

function DifferentialPair() {
  return <g textAnchor="middle" fontSize="16">
    {['A','B'].map((name,i) => {
      const color = i===0 ? '#265be7' : '#6952ab'
      return <g key={name}>
        <g transform={i===1 ? 'translate(400 0) scale(-1 1)' : undefined} fill="none" stroke={color} strokeWidth="3">
          <path d="M147 27v22h-24v44h24v29h53M113 44v54M46 71h67"/>
          <circle cx="147" cy="23" r="4"/>
        </g>
        <text x={i===0 ? 92 : 308} y="28">부하</text>
        <text x={i===0 ? 26 : 374} y="77" fill={color} fontSize="22">{i===0 ? '+' : '−'}</text>
        <rect x={i===0 ? 145 : 219} y="55" width="36" height="32" rx="6" fill={color}/>
        <text x={i===0 ? 163 : 237} y="77" fill="white">{name}</text>
      </g>
    })}
    <circle cx="200" cy="122" r="4" fill="#1b345e"/>
    <g fill="none" stroke="#1b345e" strokeWidth="2.6">
      <path d="M200 122v20m0 38v15m-16 0h32m-26 6h20m-14 6h8"/>
      <circle cx="200" cy="161" r="19"/>
      <path d="M200 149v23m-7-7 7 7 7-7"/>
    </g>
    <text x="284" y="167" fontSize="14">바이어스 전류</text>
  </g>
}

function LogicComparison({ carry }: { carry: boolean }) {
  const { a, b, flip } = useSignals()
  return <>
    <div className="compare-controls">
      <div className="bit-readout">
        <Bit name="입력 A" value={a} toggle={() => flip('a')}/>
        <Bit name="입력 B" value={b} toggle={() => flip('b')}/>
      </div>
      <strong role="status">합 {+(a!==b)} · 자리올림 {+(a&&b)}</strong>
    </div>
    <div className="panel-row">
      {!carry && <Panel level="architecture" title={`ALU · ${+a} + ${+b} = ${+a + +b}`}
        note="CPU의 연산 장치 안에는 여러 비트를 더하는 가산기가 있습니다. 여기서는 아래 자리에서 들어오는 올림이 없는 첫 비트를 살펴봅니다.">
        <Architecture highlight="alu"/>
      </Panel>}
      <Panel level="logic" title={`반가산기 · 합 ${+(a!==b)}, 자리올림 ${+(a&&b)}`}
        note="XOR의 출력은 현재 자리의 합입니다. 두 입력이 모두 1일 때만 AND가 다음 자리로 1을 보냅니다.">
        <Adder a={a} b={b}/>
      </Panel>
      {carry && <>
        <Panel level="logic" title={`NAND · 중간값 ${+!(a&&b)}`} note="AND를 두 단계로 구현할 수 있습니다. 먼저 NAND가 원하는 자리올림의 반대 값을 만듭니다.">
          <Nand a={a} b={b}/>
        </Panel>
        <Panel level="circuit" title={`인버터 · 자리올림 ${+(a&&b)}`} note="이 중간값을 두 트랜지스터의 게이트에 넣으면 인버터가 한 번 더 뒤집습니다. 그 출력은 첫 그림의 AND와 같습니다.">
          <Circuit high={!(a&&b)}/>
        </Panel>
      </>}
    </div>
  </>
}

function Examples({ edge }: { edge: Edge }) {
  const { high } = useSignals()
  switch (edge.topic) {
    case 'inverter': return <InverterComparison fromDevice={edge.lower==='device'}/>
    case 'adder':
    case 'carry': return <LogicComparison carry={edge.topic==='carry'}/>
    case 'instruction': return <div className="panel-row">
      <Panel level="software" title="C의 a + b → RISC-V의 add" note="두 인수 5와 3을 레지스터 a0와 a1에 넣었다고 가정합니다. 컴파일된 add a0, a0, a1은 두 값을 더해 a0에 쓰라는 명령입니다.">
        <Code/>
      </Panel>
      <Panel level="architecture" title="레지스터 → ALU → 레지스터" note="CPU가 명령을 해석하고 레지스터의 5와 3을 ALU에 보냅니다. ALU가 8을 계산하면 CPU는 그 값을 a0에 저장합니다.">
        <Architecture highlight="alu"/>
      </Panel>
    </div>
    case 'sensor': return <div className="panel-row">
      <Panel level="architecture" title="센서와 ADC 사이" note="센서에서 받은 아날로그 전압을 ADC가 디지털 값으로 바꿉니다. 이때 센서와 ADC 사이의 연결선을 확대해 봅니다.">
        <Architecture highlight="adc"/>
      </Panel>
      <Panel level="circuit" title="전압 팔로어 · 1.2 V → 1.2 V" note="버퍼를 넣으면 센서에 걸리는 부하를 줄일 수 있습니다. 출력 전압은 입력 전압을 따라가고 ADC는 버퍼의 출력을 읽습니다.">
        <AnalogCircuit/>
      </Panel>
    </div>
    case 'pair': return <div className="panel-row">
      <Panel level="circuit" title="연산증폭기의 입력 차동쌍" note="두 NMOS가 소스를 공유합니다. + 단자에는 A의 게이트가, − 단자에는 B의 게이트가 연결됩니다.">
        <DifferentialPair/>
      </Panel>
      <Panel level="layout" title="A₁ + A₂와 B₁ + B₂" note="각 소자를 반으로 나눠 대각선에 배치합니다. A와 B의 중심을 맞추면 위치에 따른 선형적인 특성 차이를 줄일 수 있습니다.">
        <AnalogLayout/>
      </Panel>
      <Panel level="device" title="단위 소자 하나의 단면" note="각 조각은 같은 치수의 NMOS입니다. A₁과 A₂의 게이트끼리, 소스끼리, 드레인끼리 연결해 하나의 A로 동작시킵니다. B도 마찬가지입니다.">
        <Device high={high}/>
      </Panel>
    </div>
    case 'pattern': return <div className="panel-row">
      <Panel level="device" title="채널 위의 게이트 전극" note="주황색 게이트는 노란 절연막을 사이에 두고 채널을 제어합니다. 이 전극의 모양을 어떻게 남기는지 살펴봅니다.">
        <Device high={high}/>
      </Panel>
      <Panel level="process" title="노광 → 현상 → 식각" note="가운데를 마스크로 가리면 양성 감광막은 빛을 받은 양옆만 현상액에 녹습니다. 드러난 전극막을 식각하고 나머지 감광막을 벗기면 가운데 게이트가 남습니다.">
        <Process/>
      </Panel>
    </div>
  }
}

export function Comparison({edge, close}: { edge: Edge; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    dialog.querySelector('h2')?.focus({ preventScroll: true })
    return () => dialog.close()
  }, [])
  return <dialog className="comparison" aria-labelledby="comparison-title" ref={ref}
    onCancel={event => { event.preventDefault(); close() }}
    onClick={event => { if (event.target===ref.current) close() }}>
    <div className="comparison-body">
      <div className="compare-heading">
        <div>
          <span className="compare-label">계층 연결</span>
          <h2 id="comparison-title" tabIndex={-1}>{topics[edge.topic]}</h2>
        </div>
        <button className="icon" aria-label="연결 보기 닫기" onClick={close}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="m5 5 14 14M5 19 19 5" stroke="currentColor" strokeWidth="2"/>
          </svg>
        </button>
      </div>
      <Examples edge={edge}/>
    </div>
  </dialog>
}
