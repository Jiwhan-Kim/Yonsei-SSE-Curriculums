# 연세대학교 시스템반도체공학과 교과 로드맵

[교과 로드맵 열기](https://jiwhan-kim.github.io/Yonsei-SSE-Curriculums/)

연세대학교 시스템반도체공학과(Department of Systems Semiconductor Engineering)의 학기별 권장 과목과 2021–2026학년도 정규학기 개설 이력을 비교하는 한국어 웹 앱입니다. React, TypeScript, Vite로 구성했으며 조회에 필요한 데이터는 빌드에 포함됩니다.

## 로컬 실행

Node.js 22.18 이상에서 저장소 폴더를 열고, 처음 설치할 때 다음 명령을 실행합니다.

```sh
npm ci
npm run dev
```

설치가 끝난 뒤에는 `npm run dev`만 실행하면 됩니다. Windows에서 `npm ci`로 다시 설치할 때는 이 프로젝트의 개발 서버와 미리보기 서버를 먼저 해당 터미널에서 Ctrl+C로 종료하세요. 실행 중인 Vite가 Rollup 파일을 사용하고 있으면 `npm ci`가 해당 파일을 교체할 때 `EPERM: operation not permitted, unlink` 오류가 발생할 수 있습니다.

기본 개발 주소는 [로컬 교과 로드맵](http://localhost:5173/Yonsei-SSE-Curriculums/)입니다. 포트가 사용 중이면 터미널에 표시되는 주소를 엽니다. PowerShell에서 npm 스크립트 실행이 제한된 환경에서는 `npm.cmd`를 사용할 수 있습니다.

## 로드맵과 개설 이력

- **교육과정 로드맵**은 최신 학년도(현재 2026년)의 개설 자료를 기준으로 합니다. 두 학기에 모두 개설되는 아날로그회로실험은 2학년 2학기, 디지털설계및실험은 3학년 1학기에 한 번씩 표시합니다. 학과 개설 기록에 없는 수학·물리·화학·정보처리 과목은 학과 권장 위치에 과목명만 표시합니다. 모바일에서는 학년을 선택해 두 학기를 나란히 봅니다.
- **교과 분야**는 기초 공통, 반도체 소자·공정, 회로 설계, 디지털 시스템 설계, 컴퓨터 시스템, 인공지능, 전공 공통·종합설계입니다. 컴퓨터 시스템은 HW(컴퓨터구조)와 SW(시스템 소프트웨어)로 나누어 표시합니다. 과목 배경색은 분야를, SYS 과목 카드의 배지는 과목종별과 실험 여부를 표시합니다.
- **연결선**은 학과 도식에서 읽은 관계를 실선으로, 추가로 제안하는 학습 경로를 점선으로 표시합니다. 마우스를 올리거나 Tab으로 과목 버튼에 이동하면 직접 연결된 과목을 강조합니다. 공식 선수요건은 수강편람에서 확인하세요.
- **연도별 개설 현황**은 2026년부터 열립니다. 선택한 학년도의 실제 대상 학년·학기에 카드를 배치하고 같은 과목의 분반 수를 표시합니다. 권장 위치와 실제 위치가 대응하는 경우에만 해당 연결선을 표시합니다.
- **검색과 필터**는 과목명·학정번호·교수명·태그 검색과 분야, 수업 형태, 과목종별 필터를 조합합니다. `#RTL`, `#CMOS`, `#Compiler`처럼 검색하면 해당 태그와 일치하는 과목을 찾습니다. 교수 검색 범위는 교육과정 보기에서 전체 이력, 연도별 보기에서 선택 연도입니다. 학과 도식에 없는 SYS1101은 ‘로드맵 외 수강편람 과목’에서도 열 수 있습니다.
- **과목 상세**는 카드 클릭, Enter 또는 Space로 열고 Esc 또는 닫기 버튼으로 닫습니다. 최근 학기부터 모든 분반을 보여 주며 분반 행을 펼치면 강의실·평가방식·캠퍼스 등을 확인할 수 있습니다. 과목별 주소를 복사해 같은 화면을 다시 열 수 있습니다. [SYS3202 로컬 예시](http://localhost:5173/Yonsei-SSE-Curriculums/#/course/SYS3202)

## 데이터 구조

| 파일 | 내용과 기준 키 |
| --- | --- |
| `src/data/courses.json` | 과목 48개의 이름·학정번호·학점과 로드맵용 분야, HW/SW 구분, 수업 형태, 검색 태그를 관리합니다. |
| `src/data/offerings.json` | 172개 분반, 158개 과목·학기 조합. 행 키는 `courseId + year + semester + section + lab`입니다. |
| `src/data/roadmap.json` | 과목 47개의 원본 권장 위치 52개와 재구성한 7개 분야. `lane`은 분야 안에서 카드를 정렬할 때 사용합니다. |
| `src/data/connections.json` | 학과 도식의 연관 관계 38개와 추천 경로 10개. 양 끝은 카드 위치 ID입니다. |

`src/curriculum.ts`에서 과목 조회, 연도별 그룹화, 검색, 분반 정렬을 처리합니다. `src/Roadmap.tsx`는 로드맵과 연결선, `src/CoursePanel.tsx`는 과목 상세와 분반표, `src/main.tsx`는 보기 전환과 과목 링크를 담당합니다.

개설 이력은 인수인계 자료의 `history.xlsx` → ‘과목별 개설 이력’ 시트 A47:L219를 기준으로 만들었으며, `offerings.xlsx`와 행 단위로 대조했습니다. 2021년 2학기는 조사 자료에서 확인된 학과 분반이 0건입니다. 시간과 강의실의 빈 값은 ‘미기재’로 표시합니다. [연세대학교 수강편람](https://underwood1.yonsei.ac.kr/com/lgin/SsoCtr/initExtPageWork.do?link=handbStdntBusns) · [학과 교과소개와 로드맵](https://system.yonsei.ac.kr/sub2_1_c.php)

## 검증과 빌드

```sh
npm test
npm run build
npx playwright install chromium
npm run test:ui
```

데이터 테스트는 학기별 건수, 다중 분반, 학년·학기 이동, 교수 변경, 검색과 필터를 확인합니다. 브라우저 테스트는 빌드 결과를 프로젝트 하위 경로에 띄워 데스크톱·모바일 화면, 키보드 조작, 상세 조회와 공유 링크를 점검합니다. 테스트 서버는 기본적으로 로컬 4173번 포트를 사용합니다. 설치된 Chrome을 사용하려면 PowerShell에서 `$env:PW_CHANNEL='chrome'`을 설정한 후 `npm run test:ui`를 실행하면 됩니다.

Excel 원본과 인수인계 JSON을 다시 대조할 때는 동봉 폴더가 있는 상태에서 다음 명령을 실행합니다. Python 3.9 이상이 필요합니다.

```sh
python yonsei-sse-handoff/tools/check_data.py
```

빌드 결과는 `npm run preview`로 열 수 있습니다. [로컬 빌드 미리보기](http://localhost:4173/Yonsei-SSE-Curriculums/)

## GitHub Pages 자동 배포

`main`에 push하면 [GitHub Actions](https://github.com/Jiwhan-Kim/Yonsei-SSE-Curriculums/actions/workflows/pages.yml)에서 Node.js 24로 `npm ci`, `npm test`, `npm run build`를 실행합니다. 모든 단계가 성공하면 `dist/`를 GitHub Pages에 배포합니다. 같은 화면의 **Run workflow**에서 `main`을 선택해 수동으로 다시 배포할 수도 있습니다.

Vite의 `base`는 `/Yonsei-SSE-Curriculums/`입니다. 과목 상세는 [SYS3202](https://jiwhan-kim.github.io/Yonsei-SSE-Curriculums/#/course/SYS3202)처럼 해시 경로를 사용하므로 정적 호스팅에서 새로고침할 수 있습니다. Excel, 인수인계 자료와 테스트 결과는 배포 대상에서 제외됩니다.
