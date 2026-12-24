import systemCourses from '../data/systemCourses.json' with { type: 'json' }

export type View = keyof typeof systemCourses
export type LevelId = Exclude<View, `${string}/analog`>
export { systemCourses }

export interface Example {
  description: string
  figure: string
}

interface Level extends Example {
  id: LevelId
  title: string
  english: string
  analog?: Example
}

export const levels: Level[] = [
  {
    id: 'software', title: '소프트웨어', english: 'Software',
    description: '센서가 보낸 두 값을 더하는 코드를 살펴보세요. 컴파일러는 이 코드를 CPU가 실행할 수 있는 명령어로 바꿉니다.',
    figure: 'C 함수와 컴파일된 RISC-V 명령어의 예',
  },
  {
    id: 'architecture', title: '시스템 아키텍처', english: 'System Architecture',
    description: '센서 전압은 ADC를 거쳐 디지털 값으로 바뀝니다. CPU는 버스로 받은 값을 레지스터에 저장하고 연산 장치(ALU)에서 두 값을 더합니다.',
    figure: '센서 입력부터 CPU 연산까지의 데이터 경로',
  },
  {
    id: 'logic', title: '디지털 논리', english: 'Digital Logic',
    description: '덧셈을 1비트 단위로 나누면 논리 게이트로 표현할 수 있습니다. 두 입력을 바꿔 가며 합과 자리올림이 어떻게 달라지는지 확인하세요.',
    figure: 'XOR와 AND 게이트로 만든 1비트 반가산기',
  },
  {
    id: 'circuit', title: '회로 설계', english: 'Circuit Design',
    description: '인버터는 두 트랜지스터로 입력값을 반전합니다. 회로도에서 PMOS나 NMOS를 눌러 레이아웃과 단면에서 같은 소자를 찾아보세요.',
    figure: 'PMOS와 NMOS를 연결한 CMOS 인버터',
    analog: {
      description: '센서의 전압을 디지털 값으로 바꾸기 전에 버퍼를 거칩니다. 연산증폭기의 출력을 반전 입력으로 되돌리면 출력 전압이 입력 전압을 따라갑니다.',
      figure: '센서와 A/D 변환기 사이의 전압 팔로어',
    },
  },
  {
    id: 'layout', title: '레이아웃', english: 'Physical Layout',
    description: '주황색 게이트가 두 활성 영역을 가로지릅니다. 교차점을 눌러 그 자리에 놓이는 트랜지스터를 회로도와 단면에서 확인하세요.',
    figure: 'CMOS 인버터의 평면도 · 소자 접점과 금속 배선',
    analog: {
      description: '연산증폭기의 입력단은 두 소자의 특성이 잘 맞아야 합니다. A와 B를 같은 크기로 나누고 두 소자의 중심이 겹치도록 대칭으로 배치합니다.',
      figure: '입력 차동쌍의 공통 중심 배치 예시',
    },
  },
  {
    id: 'device', title: '반도체 소자', english: 'Semiconductor Devices',
    description: 'NMOS의 단면을 들여다보세요. 게이트 전압이 문턱 전압을 넘으면 소스와 드레인 사이에 전자가 이동할 수 있는 채널이 생깁니다.',
    figure: '평면형 NMOS의 단면과 채널 형성',
  },
  {
    id: 'process', title: '제조 공정', english: 'Fabrication',
    description: '빛으로 감광막에 패턴을 만들고 노출된 막을 식각합니다. 그림은 가운데에 게이트 전극만 남기는 예입니다.',
    figure: '양성 감광막을 이용한 패턴 전사 과정',
  },
]
