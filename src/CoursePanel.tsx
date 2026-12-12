import { Fragment, useLayoutEffect, useRef, useState } from 'react'
import { categoryName, historyOf, isSysCourse, latestYear, relatedCourses, sources, years } from './curriculum'
import type { Course, Offering } from './curriculum'

// Editorial summaries of the named courses on the department's curriculum page.
const summaries: Record<string, string> = {
  SYS2101: '저항과 축전기, 인덕터, 연산증폭기로 구성한 선형 회로를 해석합니다.',
  SYS2102: '기초 회로 이론을 실험으로 검증하고 응용 프로젝트를 수행합니다.',
  SYS2105: '배열, 리스트, 트리, 그래프를 코드로 구현하고 문제에 맞는 자료구조와 알고리즘을 선택하는 방법을 배웁니다.',
  SYS3202: '순차회로와 비동기회로를 설계하고 곱셈기, 상태기 등 디지털 시스템의 구성 요소를 살펴봅니다.',
  SYS2106: '연구자 세미나와 학생 발표를 통해 시스템반도체의 연구 주제와 동향을 살펴봅니다.',
  SYS3108: '디지털 논리회로를 실험으로 검증하고 이를 활용한 설계 프로젝트를 수행합니다.',
  SYS3208: '프로그래밍 언어의 특징을 비교하고 컴파일러의 구조를 배웁니다.',
  SYS4105: '시뮬레이터로 반도체소자를 설계하며 소자 이론을 적용합니다.',
  SYS4203: '방학 중 산업 현장 실습을 통해 문제 해결을 경험합니다.',
}
const recordKey = (row: Offering) => [row.year, row.semester, row.section, row.lab].join('-')

function History({ course, selectedYear }: { course: Course; selectedYear?: number }) {
  const [filter, setFilter] = useState('')
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set())
  const rows = historyOf(course.id).filter(row => !filter || row.year === Number(filter))
  function toggle(key: string) {
    setExpanded(previous => {
      const next = new Set(previous)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }
  return <section className="history" aria-labelledby="history-title">
    <div className="detail-heading"><h3 id="history-title">개설 이력 <small>{rows.length}건</small></h3>
      <select aria-label="개설 이력 연도" value={filter} onChange={e => setFilter(e.target.value)}>
        <option value="">전체 연도</option>{years.map(y => <option key={y} value={y}>{y}학년도</option>)}
      </select>
    </div>
    {rows.length > 0 ? <table className="history-table">
      <caption className="sr-only">{course.name}의 분반별 개설 이력</caption>
      <thead><tr>{['학기','학년','담당교수','분반-실습','강의시간','상세'].map(title => <th key={title} scope="col">{title}</th>)}</tr></thead>
      <tbody>{rows.map(row => {
        const key = recordKey(row), isOpen = expanded.has(key), term = `${row.year}년 ${row.semester}학기`
        return <Fragment key={key}><tr className={row.year === selectedYear ? 'chosen-year' : undefined}>
          <th scope="row"><b>{row.year}</b> {row.semester}학기</th><td>{row.grade}학년</td><td>{row.professor}</td>
          <td className="section-number">{row.section}-{row.lab}</td><td className="time-cell">{row.time ?? '미기재'}</td>
          <td><button className="expand" onClick={() => toggle(key)} aria-expanded={isOpen}
            aria-label={`${term} ${row.section}-${row.lab} 분반 상세`}><i className="chevron" /></button></td>
        </tr>{isOpen && <tr className="expanded-row"><td colSpan={6}><dl>
          {Object.entries({강의실: row.room ?? '미기재', 평가방식: row.evaluation, 캠퍼스: row.campus, 과목종별: row.type, 학점: `${row.credits}학점`}).map(([key,value]) =>
            <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}
        </dl></td></tr>}</Fragment>
      })}</tbody>
    </table> : <p className="history-empty">{filter || `${years.at(-1)}–${latestYear}`}학년도 자료에서 이 과목의 개설 기록을 찾을 수 없습니다.</p>}
  </section>
}

interface Props { course: Course; selectedYear: number; close: () => void; navigate: (id: string) => void }
export function CoursePanel({ course, selectedYear, close, navigate }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const history = historyOf(course.id)
  const sys = isSysCourse(course)
  const current = history.find(row => row.year === selectedYear)
  const basis = current ?? history[0]
  const types = basis ? [...new Set(history.filter(r => r.year === basis.year && r.semester === basis.semester).map(r => r.type))].join(' · ') : ''
  const diagram = relatedCourses(course.id, 'diagram')
  const recommended = relatedCourses(course.id, 'recommended')
  useLayoutEffect(() => {
    const element = dialog.current!
    element.showModal()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { element.close(); document.body.style.overflow = overflow }
  }, [])
  useLayoutEffect(() => {
    if (dialog.current) dialog.current.scrollTop = 0
    title.current?.focus({ preventScroll: true })
  }, [course.id])
  return <dialog className="course-panel" ref={dialog} aria-labelledby="course-title" onCancel={e => { e.preventDefault(); close() }}
    onClick={e => { if (e.target === dialog.current) close() }}>
    <div className="panel-content">
      <div className="panel-bar"><strong>과목 상세</strong><button className="close-button" onClick={close} aria-label="과목 상세 닫기">×</button></div>
      <header className="course-intro" data-field={course.category}>
        {sys && <span className="course-code">{course.code}</span>}
        <h2 id="course-title" ref={title} tabIndex={-1}>{course.name}</h2>
        {sys && <div className="metadata"><span><i className="field-mark" />{categoryName(course)}</span>
          <span>{course.credits === null ? '학점 미확인' : `${course.credits}학점`}</span>
          <span>{course.format}</span>
          <span>{basis ? `${types} (${basis.year}년 ${basis.semester}학기)` : '과목종별 미확인'}</span>
        </div>}
        {course.tags && <div className="course-tags">{course.tags.map(tag => <span key={tag}>#{tag}</span>)}</div>}
        {sys && !current && <p className="basis-note">{selectedYear}학년도 학과 개설 기록이 없습니다.</p>}
      </header>
      <div className="panel-body">
        <History key={course.id} course={course} selectedYear={selectedYear} />
        {sys && <section className="panel-section"><h3>과목 소개</h3>
          <p>{summaries[course.id] ?? '이 과목의 소개는 아직 준비되지 않았습니다.'}</p>
          <a href={sources.department} target="_blank" rel="noreferrer">{summaries[course.id] ? '요약 출처 · 학과 교과소개' : '학과 교과소개'} ↗</a>
        </section>}
        {sys && <section className="panel-section"><h3>관련 과목</h3>
          {!diagram.length && !recommended.length && <p>연결된 과목이 없습니다.</p>}
          {[{ label: '학과 도식', courses: diagram }, { label: '추천 학습 경로', courses: recommended }].map(group =>
            group.courses.length > 0 && <div key={group.label} className="related-group">
              <h4>{group.label}</h4>
              <div className="related-buttons">{group.courses.map(c => c.code
                ? <button key={c.id} onClick={() => navigate(c.id)}>{c.name} <span aria-hidden="true">›</span></button>
                : <span key={c.id}>{c.name}</span>)}</div>
            </div>)}
        </section>}
        {sys && <section className="panel-section"><h3>수강 후기</h3><p>아직 등록된 수강 후기가 없습니다.</p></section>}
        <a className="catalog-link" href={sources.catalog} target="_blank" rel="noreferrer">연세대학교 수강편람 ↗</a>
      </div>
    </div>
  </dialog>
}
