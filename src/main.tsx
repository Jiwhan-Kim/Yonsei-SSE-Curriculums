import { useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { categories, courseById, courseTypes, emptyFilters, historyOf, courses, selectRoadmap, sources, years } from './curriculum'
import type { Filters, Mode } from './curriculum'
import { ChipIllustration } from './ChipIllustration'
import { Roadmap } from './Roadmap'
import { CoursePanel } from './CoursePanel'
import './style.css'

function readCourseHash() {
  const id = location.hash.match(/^#\/course\/([\w-]+)$/)?.[1]
  return id && courseById.has(id) ? id : null
}
const sectionCount = courses.reduce((count, course) => count + historyOf(course.id).length, 0)
function App() {
  const [mode, setMode] = useState<Mode>('roadmap')
  const [year, setYear] = useState(years[0])
  const [filters, setFilters] = useState<Filters>(emptyFilters)
  const [selected, setSelected] = useState(readCourseHash)
  const trigger = useRef<HTMLButtonElement | null>(null)
  const search = useRef<HTMLInputElement>(null)
  const model = useMemo(() => selectRoadmap(mode, year, filters), [mode, year, filters])
  const course = selected ? courseById.get(selected) : undefined
  useEffect(() => {
    function sync() { setSelected(readCourseHash()) }
    window.addEventListener('hashchange', sync)
    window.addEventListener('popstate', sync)
    return () => { window.removeEventListener('hashchange', sync); window.removeEventListener('popstate', sync) }
  }, [])
  const wasOpen = useRef(false)
  useEffect(() => {
    if (wasOpen.current && !selected) (trigger.current ?? search.current)?.focus({ preventScroll: true })
    wasOpen.current = !!selected
  }, [selected])
  function openCourse(id: string, button: HTMLButtonElement) {
    trigger.current = button
    window.history.pushState({ coursePanel: true }, '', `#/course/${id}`)
    setSelected(id)
  }
  function closeCourse() {
    if (window.history.state?.coursePanel) window.history.back()
    else {
      window.history.replaceState(null, '', location.pathname + location.search)
      setSelected(null)
    }
  }
  const changeFilter = (key: keyof Filters, value: string) => setFilters(previous => ({ ...previous, [key]: value }))
  return <>
    <header className="masthead"><div className="wrap mast-inner">
      <div className="brand"><span className="chip-logo" aria-hidden="true"><i /></span><strong>연세대학교</strong><span className="dept">시스템반도체공학과</span></div>
      <a href={sources.department} target="_blank" rel="noreferrer">학과 교과소개 <span aria-hidden="true">↗</span></a>
    </div></header>
    <main className="wrap">
      <section className="hero" aria-labelledby="title"><ChipIllustration /><div className="hero-content">
        <h1 id="title">시스템반도체 교과 로드맵</h1>
        <p>학기별 권장 과목과 2021–2026학년도 개설 이력을 탐색하세요.</p>
        <div className="hero-facts"><span><b>8</b>개 학기</span><span><b>{Object.keys(categories).length}</b>개 분야</span><span><b>{sectionCount}</b>개 분반</span></div>
      </div></section>
      <nav className="modes" aria-label="보기 선택">{(['roadmap','annual'] as const).map(m =>
        <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)}>
          <i className={m === 'roadmap' ? 'map-icon' : 'calendar-icon'} aria-hidden="true" />{m === 'roadmap' ? '교육과정 로드맵' : '연도별 개설 현황'}
        </button>)}</nav>
      <section className="filters" aria-label="교과목 검색과 필터">
        <label className="search"><i className="search-icon" aria-hidden="true" /><input ref={search} type="search"
          aria-label="과목명, 학정번호, 교수명 검색" placeholder="과목명, 학정번호, 교수명 검색" value={filters.query} onChange={e => changeFilter('query', e.target.value)} /></label>
        {mode === 'annual' && <select className="year-filter" aria-label="개설 학년도" value={year} onChange={e => setYear(Number(e.target.value))}>
          {years.map(y => <option key={y} value={y}>{y}학년도</option>)}</select>}
        <select aria-label="교과 분야" value={filters.category} onChange={e => changeFilter('category', e.target.value)}>
          <option value="">전체 분야</option>{Object.entries(categories).map(([id,name]) => <option key={id} value={id}>{name}</option>)}<option value="unassigned">분야 미지정</option>
        </select>
        <select aria-label="과목종별" value={filters.type} onChange={e => changeFilter('type', e.target.value)}>
          <option value="">전체 과목종별</option>{courseTypes.map(type => <option key={type}>{type}</option>)}
        </select>
        <button className="reset" onClick={() => setFilters(emptyFilters)}><span aria-hidden="true">↺</span> 초기화</button>
      </section>
      <Roadmap model={model} mode={mode} year={year} selected={selected} openCourse={openCourse} clearFilters={() => setFilters(emptyFilters)} />
      <footer><span>연세대학교 시스템반도체공학과 · 2021–2026학년도 정규학기</span><div><a href={sources.diagram} target="_blank" rel="noreferrer">로드맵 원본 ↗</a><a href={sources.catalog} target="_blank" rel="noreferrer">수강편람 ↗</a></div></footer>
    </main>
    {course && <CoursePanel course={course} selectedYear={mode === 'annual' ? year : undefined} close={closeCourse} navigate={id => {
      window.history.replaceState(window.history.state, '', `#/course/${id}`)
      setSelected(id)
    }} />}
  </>
}

createRoot(document.getElementById('root')!).render(<App />)
