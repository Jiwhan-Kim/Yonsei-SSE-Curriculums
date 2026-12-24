export type LayerId = 'fabrication' | 'device' | 'analog' | 'digital' | 'layout'
  | 'microarchitecture' | 'architecture' | 'os' | 'software'

export interface Layer {
  id: LayerId
  no: number
  name: string
  korean: string
  /** The layers this one stands on. Rows, states and routes all derive from it. */
  needs: LayerId[]
  question: string
  /** Handled by whoever works here, covered for everyone above. */
  inside: string[]
  /** What 5 + 3 is on this layer, as a noun phrase that takes 입니다. */
  scene: string
}

/** What crosses a boundary. `courses` are the ones closest to the promise. V_th renders with a subscript. */
export interface Pin { term: string; note: string; courses: string[] }
export interface Boundary {
  lower: LayerId
  upper: LayerId
  pins: Pin[]
  /** When the promise stops holding and the lower layer has to be opened. */
  peek: string
}

export const layers: Layer[] = [
  {
    id: 'fabrication', no: 1, name: 'Fabrication', korean: '제조 공정', needs: [],
    question: '그린 모양을 웨이퍼 위에 어떻게 똑같이 만들까?',
    inside: ['노광 조건', '식각 레시피', '박막 증착', '이온 주입', 'CMP', '세정'],
    scene: '빛으로 그려 남긴 게이트 한 줄',
  },
  {
    id: 'device', no: 2, name: 'Device', korean: '반도체 소자', needs: [],
    question: '전압으로 전류를 어떻게 켜고 끌까?',
    inside: ['에너지 밴드', '도핑 분포', 'pn 접합', '반전층', '이동도', '터널링'],
    scene: '게이트 전압이 열어 준 채널',
  },
  {
    id: 'analog', no: 3, name: 'Analog Circuit', korean: '아날로그 회로', needs: ['fabrication', 'device'],
    question: '연속으로 변하는 신호를 얼마나 정확하게 키우고 더할까?',
    inside: ['바이어스', '이득 계산', '귀환', '주파수 보상', '잡음 해석'],
    scene: '한 점으로 모이는 두 전류',
  },
  {
    id: 'digital', no: 4, name: 'Digital Circuit', korean: '디지털 회로', needs: ['fabrication', 'device'],
    question: '0과 1을 얼마나 빠르고 적은 전력으로 계산할까?',
    inside: ['논리 최소화', '트랜지스터 크기', '플립플롭 구조', '지연 계산', 'SRAM 셀'],
    scene: '맨 아랫자리 1 + 1의 올림을 만드는 NAND',
  },
  {
    id: 'layout', no: 5, name: 'Layout', korean: '레이아웃', needs: ['analog', 'digital'],
    question: '회로를 어떤 모양으로 놓고 어떻게 이을까?',
    inside: ['도형 좌표', '배선 트랙', '웰과 탭', 'DRC와 LVS', '기생 성분 추출'],
    scene: '덧셈기를 이루는 셀 하나의 도형',
  },
  {
    id: 'microarchitecture', no: 6, name: 'Micro-architecture', korean: '마이크로아키텍처', needs: ['layout'],
    question: '같은 명령어를 어떤 구조로 더 빨리 처리할까?',
    inside: ['파이프라인', '포워딩', '분기 예측', '비순차 실행', '제어 FSM'],
    scene: '파이프라인의 실행 칸 하나',
  },
  {
    id: 'architecture', no: 7, name: 'Architecture', korean: '컴퓨터 구조', needs: ['microarchitecture'],
    question: '하드웨어와 소프트웨어는 무엇을 약속할까?',
    inside: ['명령어 인코딩', '메모리 모델', '캐시 일관성', '버스 규격', '성능 분석'],
    scene: '하드웨어와 소프트웨어가 함께 읽는 32비트',
  },
  {
    id: 'os', no: 8, name: 'OS', korean: '운영체제', needs: ['architecture'],
    question: '한정된 하드웨어를 여러 프로그램이 어떻게 나눠 쓸까?',
    inside: ['스케줄러', '페이지 교체', '장치 드라이버', '파일 시스템 구현', '커널 락'],
    scene: '내 프로그램이 잠깐 빌린 CPU 시간',
  },
  {
    id: 'software', no: 9, name: 'Software', korean: '소프트웨어', needs: ['os'],
    question: '풀고 싶은 문제를 어떤 코드로 옮길까?',
    inside: ['자료구조', '알고리즘', '컴파일러', '동시성', '학습 모델'],
    scene: '코드 한 줄',
  },
]

export const boundaries: Boundary[] = [
  {
    lower: 'fabrication', upper: 'analog',
    pins: [
      { term: '공정 코너', note: '빠른 칩과 느린 칩, 양 끝의 조건', courses: ['SYS3206'] },
      { term: '소자 산포', note: '나란한 두 소자가 서로 다른 정도', courses: ['SYS3206'] },
      { term: 'SPICE 모델', note: '시뮬레이터가 읽는 소자 파라미터', courses: ['SYS3207'] },
      { term: 'L과 전압의 한계', note: '가장 짧은 채널과 걸 수 있는 전압', courses: ['SYS3206'] },
    ],
    peek: '오프셋이 시뮬레이션보다 클 때. 산포가 어느 공정에서 생겼는지 찾아야 합니다.',
  },
  {
    lower: 'device', upper: 'analog',
    pins: [
      { term: 'I–V 특성', note: 'V_GS와 V_DS를 넣으면 전류가 나오는 식', courses: ['SYS3005'] },
      { term: 'g_m과 r_o', note: '곱하면 이득이 되는 두 값', courses: ['SYS3005'] },
      { term: 'V_th', note: '채널이 생기기 시작하는 전압', courses: ['SYS3005'] },
      { term: 'C_gs와 C_gd', note: '속도의 한계를 정하는 기생 커패시턴스', courses: ['SYS3005'] },
    ],
    peek: '채널이 짧아 제곱 법칙이 맞지 않을 때. 소자 안에서 무슨 일이 생기는지 봐야 합니다.',
  },
  {
    lower: 'fabrication', upper: 'digital',
    pins: [
      { term: '게이트 피치', note: '셀을 촘촘히 놓는 한계, 곧 면적', courses: ['SYS3206'] },
      { term: '공정 코너', note: '가장 느린 칩도 클록을 맞춰야 한다', courses: ['SYS3206'] },
      { term: 'V_th 옵션', note: '빠른 LVT와 덜 새는 HVT', courses: ['SYS3207'] },
      { term: '금속층', note: '배선 층수와 저항, 커패시턴스', courses: ['SYS3206'] },
    ],
    peek: '같은 칩 안에서도 지연이 다를 때. 원인은 선폭과 막 두께의 산포에 있습니다.',
  },
  {
    lower: 'device', upper: 'digital',
    pins: [
      { term: '스위치 모델', note: 'NMOS는 1에, PMOS는 0에 켜진다', courses: ['SYS3005'] },
      { term: 'R_on과 C_g', note: '둘의 곱이 게이트 지연을 정한다', courses: ['SYS3005'] },
      { term: 'V_th', note: '낮추면 빨라지고 더 많이 샌다', courses: ['SYS4209'] },
      { term: '메모리 셀', note: 'SRAM과 DRAM이 1비트를 붙잡는 법', courses: ['SYS3106'] },
    ],
    peek: '꺼진 스위치에서도 전류가 샐 때. FinFET과 GAA가 나온 이유가 여기 있습니다.',
  },
  {
    lower: 'analog', upper: 'layout',
    pins: [
      { term: '회로도', note: '무엇을 어디에 잇는지, LVS의 기준', courses: ['SYS4101'] },
      { term: 'W/L과 핑거 수', note: '소자의 크기와 나누는 방법', courses: ['SYS4101'] },
      { term: '맞춰야 할 쌍', note: '차동쌍과 전류 미러처럼 똑같아야 할 소자', courses: ['SYS3103'] },
      { term: '노드 전류', note: '배선 폭을 정하는 값', courses: ['SYS4101'] },
    ],
    peek: '배선의 기생 성분 때문에 회로가 발진할 때. 도면만 고쳐서는 풀리지 않습니다.',
  },
  {
    lower: 'digital', upper: 'layout',
    pins: [
      { term: '게이트 넷리스트', note: '어떤 셀을 어떻게 잇는지 적은 목록', courses: ['SYS3108'] },
      { term: '표준 셀', note: '높이를 맞춘 게이트, 핀만 보고 놓는다', courses: ['SYS3201'] },
      { term: '클록 주기', note: '신호가 도착해야 하는 마감 시간', courses: ['SYS3201'] },
      { term: '스위칭 전력', note: '전원망의 굵기를 정하는 값', courses: ['SYS3201'] },
    ],
    peek: '배선이 길어 클록을 못 맞출 때. 논리를 나누거나 셀을 키워야 합니다.',
  },
  {
    lower: 'layout', upper: 'microarchitecture',
    pins: [
      { term: '면적', note: 'ALU 하나가 차지하는 크기', courses: ['SYS4205'] },
      { term: '최대 클록', note: '배선까지 넣고 잰 가장 긴 경로', courses: ['SYS4205'] },
      { term: '전력', note: '블록마다 쓰는 와트', courses: ['SYS4205'] },
      { term: '매크로', note: '크기와 지연이 정해진 SRAM과 PLL', courses: ['SYS4210'] },
    ],
    peek: '블록 사이 배선이 한 클록을 넘을 때. 배치에 맞춰 파이프라인을 다시 나눕니다.',
  },
  {
    lower: 'microarchitecture', upper: 'architecture',
    pins: [
      { term: '차례를 지킨 결과', note: '속에서 뒤섞어도 밖에서는 순서대로 보인다', courses: ['SYS3203'] },
      { term: 'CPI', note: '명령어 하나에 드는 평균 클록 수', courses: ['SYS3203'] },
      { term: '캐시 크기와 지연', note: '어디까지가 빠른 메모리인지', courses: ['SYS3203'] },
      { term: '연산 장치', note: '곱셈과 부동소수점을 얼마나 빨리 하는지', courses: ['SYS3202'] },
    ],
    peek: '추측 실행의 흔적이 캐시에 남아 비밀이 샐 때. 2018년에 알려진 Spectre입니다.',
  },
  {
    lower: 'architecture', upper: 'os',
    pins: [
      { term: '레지스터', note: '문맥을 바꿀 때 저장하고 되돌릴 상태', courses: ['SYS3104'] },
      { term: '특권 모드', note: '커널만 쓸 수 있는 명령과 들어가는 문', courses: ['SYS3104'] },
      { term: '인터럽트', note: '장치가 커널을 부르는 방법', courses: ['SYS3204'] },
      { term: '페이지 테이블', note: '가상 주소를 실제 주소로 바꾸는 표', courses: ['SYS3104'] },
    ],
    peek: '코어를 늘렸는데 오히려 느릴 때. 캐시 일관성 트래픽을 봐야 합니다.',
  },
  {
    lower: 'os', upper: 'software',
    pins: [
      { term: '시스템 콜', note: '파일과 네트워크를 부탁하는 함수', courses: ['SYS3107'] },
      { term: '프로세스', note: 'CPU를 혼자 쓰는 것처럼 보인다', courses: ['SYS3107'] },
      { term: '가상 메모리', note: '메모리를 혼자 쓰는 것처럼 보인다', courses: ['SYS3107'] },
      { term: '파일', note: '디스크가 이름 붙은 바이트로 보인다', courses: ['SYS3107'] },
    ],
    peek: '멀쩡하던 프로그램이 갑자기 느릴 때. 페이지가 디스크를 오가는지 봐야 합니다.',
  },
]

export const layerById = new Map(layers.map(layer => [layer.id, layer]))
export const isLayer = (id: string | undefined): id is LayerId => layerById.has(id as LayerId)

/** Everything a layer rests on, directly or not. */
export function groundOf(id: LayerId): Set<LayerId> {
  const found = new Set<LayerId>()
  const visit = (current: LayerId) => layerById.get(current)!.needs.forEach(lower => {
    if (!found.has(lower)) { found.add(lower); visit(lower) }
  })
  visit(id)
  return found
}

const height = (id: LayerId): number => {
  const { needs } = layerById.get(id)!
  return needs.length ? 1 + Math.max(...needs.map(height)) : 0
}

/** Layers of equal height share a row, highest row first. */
export const rows: Layer[][] = layers.reduce<Layer[][]>((all, layer) => {
  (all[height(layer.id)] ??= []).push(layer)
  return all
}, []).reverse()

/**
 * How a layer looks from the one you stand on.
 * open: here · below: promises only · deep: name only · above/far: built on you · side: same height
 */
export type State = 'open' | 'below' | 'deep' | 'above' | 'far' | 'side'
export function stateOf(id: LayerId, focus: LayerId): State {
  if (id === focus) return 'open'
  if (layerById.get(focus)!.needs.includes(id)) return 'below'
  if (layerById.get(id)!.needs.includes(focus)) return 'above'
  if (groundOf(focus).has(id)) return 'deep'
  return groundOf(id).has(focus) ? 'far' : 'side'
}

export function boundaryOf(lower: LayerId, upper: LayerId): Boundary | undefined {
  return boundaries.find(boundary => boundary.lower === lower && boundary.upper === upper)
}
