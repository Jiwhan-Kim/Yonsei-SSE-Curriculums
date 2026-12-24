import { levels, type View } from './levels.ts'

export const topics = {
  instruction: '코드 한 줄을 CPU가 실행하는 과정',
  adder: 'ALU 안에서 일어나는 1비트 덧셈',
  carry: '자리올림을 만드는 NAND와 인버터',
  inverter: '회로도에서 트랜지스터 단면까지',
  sensor: '센서 전압이 디지털 값이 되기까지',
  pair: '연산증폭기 입력단의 대칭 배치',
  pattern: '마스크에서 게이트 전극까지',
}

export interface Edge {
  upper: View
  lower: View
  topic: keyof typeof topics
  summary: string
}

// One relationship is shown at both ends. The ADC path bypasses the adder.
export const edges: Edge[] = [
  { upper: 'software', lower: 'architecture', topic: 'instruction',
    summary: 'C의 a + b가 ADD 명령이 되고, CPU의 ALU가 실행합니다.' },
  { upper: 'architecture', lower: 'logic', topic: 'adder',
    summary: 'ALU의 덧셈기에서 한 비트의 합과 자리올림을 만듭니다.' },
  { upper: 'architecture', lower: 'circuit/analog', topic: 'sensor',
    summary: '센서와 ADC 사이에서 버퍼가 입력 전압을 전달합니다.' },
  { upper: 'logic', lower: 'circuit', topic: 'carry',
    summary: 'NAND의 출력을 인버터로 뒤집으면 자리올림 AND가 됩니다.' },
  { upper: 'circuit', lower: 'layout', topic: 'inverter',
    summary: '회로도의 두 게이트는 입력선 하나로, 두 드레인은 출력선 하나로 연결됩니다.' },
  { upper: 'circuit/analog', lower: 'layout/analog', topic: 'pair',
    summary: '입력 차동쌍의 두 소자를 나눠 중심이 같도록 배치합니다.' },
  { upper: 'layout', lower: 'device', topic: 'inverter',
    summary: '게이트와 활성 영역이 교차하는 곳을 자르면 채널의 위치가 보입니다.' },
  { upper: 'layout/analog', lower: 'device', topic: 'pair',
    summary: '입력쌍을 이루는 각 단위 소자에서 게이트가 채널을 제어합니다.' },
  { upper: 'device', lower: 'process', topic: 'pattern',
    summary: '노광과 식각을 거쳐 채널 위에 게이트 전극을 남깁니다.' },
]

export function levelIndex(view: string) {
  return levels.findIndex(({ id }) => id === view.split('/')[0])
}

export function neighbors(view: View) {
  return edges.filter(e => e.upper === view || e.lower === view).map(edge => {
    const up = edge.lower === view
    const target = up ? edge.upper : edge.lower
    return { edge, up, target, index: levelIndex(target) }
  })
}
