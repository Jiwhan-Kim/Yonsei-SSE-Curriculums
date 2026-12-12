import { Fragment, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { categories, categoryName, courseById, groupCards, isSysCourse } from './curriculum'
import type { Card, Mode, selectRoadmap } from './curriculum'

interface Props {
  model: ReturnType<typeof selectRoadmap>
  mode: Mode
  selected: string | null
  openCourse: (id: string, trigger: HTMLButtonElement) => void
  clearFilters: () => void
}
type Line = { from: string; to: string; d: string; kind: string }
const grades = [1, 2, 3, 4]
const column = (card: Card) => (card.grade - 1) * 2 + card.semester
const phoneQuery = window.matchMedia('(max-width: 700px)')
function subscribeToWidth(notify: () => void) {
  phoneQuery.addEventListener('change', notify)
  return () => phoneQuery.removeEventListener('change', notify)
}

function CardTitle({ name }: { name: string }) {
  const words = name.split(/(?=및|소프트웨어|논리회로|집적회로|공학개론|IC설계|아키텍처|제작실험|모델링|설계론)/)
  return <strong>{words.map((word, i) =>
    <Fragment key={i}>{i > 0 && <wbr />}{word}</Fragment>)}</strong>
}

export function Roadmap({ model, mode, selected, openCourse, clearFilters }: Props) {
  const { extra, totals, basis } = model
  const grid = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<string | null>(null)
  const [focus, setFocus] = useState<string | null>(null)
  const [drawLines, setDrawLines] = useState(true)
  const [grade, setGrade] = useState(1)
  const [lines, setLines] = useState<Line[]>([])
  const isPhone = useSyncExternalStore(subscribeToWidth, () => phoneQuery.matches)
  const availableGrades = grades.filter(g => model.cards.some(card => card.grade === g))
  const shownGrade = availableGrades.includes(grade) ? grade : availableGrades[0]
  const cards = useMemo(() => isPhone ? model.cards.filter(card => card.grade === shownGrade) : model.cards, [isPhone, model.cards, shownGrade])
  const edges = useMemo(() => {
    if (!isPhone) return model.edges
    const ids = new Set(cards.map(card => card.id))
    return model.edges.filter(edge => ids.has(edge.from) && ids.has(edge.to))
  }, [isPhone, model.edges, cards])
  const active = hover ?? focus
  const adjacent = new Set(edges.filter(e => e.from === active || e.to === active).flatMap(e => [e.from, e.to]))
  const groups = useMemo(() => groupCards(cards), [cards])
  const distinct = new Set(model.cards.map(card => card.courseId)).size

  useLayoutEffect(() => {
    scroller.current?.scrollTo({ top: 0, left: 0 })
    setHover(null)
  }, [cards])

  useLayoutEffect(() => {
    const root = grid.current
    if (!root || !drawLines) { setLines([]); return }
    const buttons = [...root.querySelectorAll<HTMLElement>('[data-slot]')]
    const measure = () => {
      const origin = root.getBoundingClientRect()
      const boxes = new Map(buttons.map(button => [button.dataset.slot!, button.getBoundingClientRect()]))
      const paths = edges.map(({ from, to, kind }) => {
        const a = boxes.get(from)!, b = boxes.get(to)!
        const x1 = a.right - origin.left, x2 = b.left - origin.left
        const y1 = a.top + a.height / 2 - origin.top, y2 = b.top + b.height / 2 - origin.top
        const gap = x2 - x1
        const middle = (x1 + x2) / 2 + (kind === 'recommended' ? 2 : -2)
        let d = `M${x1} ${y1} H${middle} V${y2} H${x2}`
        if (gap > a.width) {
          const clearRow = y1 === y2 && ![...boxes.values()].some(box =>
            box.left > a.right && box.right < b.left && box.top < a.bottom && box.bottom > a.top)
          const gutter = (y2 < y1 ? a.top - 5 : a.bottom + 5) - origin.top
          const inset = kind === 'recommended' ? 10 : 6
          d = clearRow ? `M${x1} ${y1} H${x2}`
            : `M${x1} ${y1} h${inset} V${gutter} H${x2 - inset} V${y2} H${x2}`
        }
        return { from, to, d, kind }
      })
      setLines(paths)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    buttons.forEach(button => observer.observe(button))
    measure()
    return () => observer.disconnect()
  }, [cards, edges, drawLines])

  return <section className="roadmap-box" aria-labelledby="board-title">
    <div className="board-heading">
      <div className="board-title">
        <h2 id="board-title">{basis}학년도 {mode === 'roadmap' ? '교육과정' : '개설 과목'}</h2>
        <span aria-live="polite">{distinct}과목</span>
      </div>
      <label className="line-toggle"><input type="checkbox" checked={drawLines} onChange={e => setDrawLines(e.target.checked)} /><span className="switch" aria-hidden="true" />연결선 표시</label>
    </div>
    <div className="legend" aria-label="연결선 범례">
      <span><i className="line-sample" />학과 도식</span>
      <span><i className="line-sample recommended" />추천 학습 경로</span>
      <span>공식 선수요건은 수강편람에서 확인하세요.</span>
    </div>
    {mode === 'annual' && <p className="term-summary">{basis}학년도 학과 개설 기록 · 1학기 {totals[0]}분반 · 2학기 {totals[1]}분반
      {totals.includes(0) && ' · 0건인 학기는 이 자료에서 확인된 학과 개설 기록이 없습니다.'}</p>}
    {cards.length > 0 ? <>
      <div className="grade-jump" aria-label="학년으로 이동">{grades.map(g => <button type="button" key={g} aria-pressed={shownGrade === g} disabled={!availableGrades.includes(g)} onClick={() => {
        setGrade(g)
        scroller.current?.scrollTo({ top: 0 })
      }}>{g}학년</button>)}</div>
      <div className="map-scroll" ref={scroller} role="region" aria-label="학기별 과목 로드맵" tabIndex={0}>
        <div className="map-width">
          <div className="map-header">
            {!isPhone && <div className="field-head">교과 분야</div>}
            {(isPhone ? [shownGrade] : grades).map(g => <div className="year-head" key={g}>
            <strong>{g}학년</strong><div><span>1학기</span><span>2학기</span></div>
          </div>)}</div>
          <div className="course-grid" ref={grid}>
            <svg className="connections" aria-hidden="true">{lines.map(line => <path key={line.from + line.to} data-kind={line.kind} d={line.d}
              className={line.from === active || line.to === active ? 'active-link' : undefined} />)}</svg>
            {groups.map(group => {
              const { category, track } = group
              const key = track ?? category
              const lanes = [...new Set(group.cards.map(card => card.lane))].sort((a,b) => a-b)
              return <section key={key} className="field-row" data-field={category} data-track={track} aria-labelledby={`field-${key}`}>
                <h3 id={`field-${key}`} className="field-label" style={{ gridRow: isPhone ? 1 : `1 / span ${lanes.length}` }}>
                  <span>{categories[category]}</span>
                  {track && <small>{track === 'HW' ? 'HW · 컴퓨터구조' : 'SW · 시스템 소프트웨어'}</small>}
                </h3>
                {group.cards.map(card => {
                  const course = courseById.get(card.courseId)!
                  const showDetails = isSysCourse(course)
                  const cell = {
                    'data-slot': card.id,
                    'data-field': category,
                    className: `course-card ${adjacent.has(card.id) ? 'related' : ''} ${active === card.id || selected === card.courseId ? 'selected' : ''}`,
                    style: { gridColumn: isPhone ? card.semester : column(card) + 1, gridRow: lanes.indexOf(card.lane) + (isPhone ? 2 : 1) },
                    onMouseEnter: () => setHover(card.id),
                    onMouseLeave: () => setHover(null),
                  }
                  if (!course.code) return <div key={card.id} {...cell}><CardTitle name={course.name} /></div>
                  const term = `${card.grade}학년 ${card.semester}학기`
                  const labels = showDetails ? [course.name, course.code, categoryName(course), course.format, ...card.types,
                    term, `${card.sections}개 분반`] : [course.name, term]
                  return <button key={card.id} type="button" {...cell}
                    aria-label={labels.join(', ')} aria-haspopup="dialog"
                    title={course.tags?.join(' · ')}
                    onFocus={() => { setHover(null); setFocus(card.id) }} onBlur={() => setFocus(null)}
                    onClick={e => openCourse(course.id, e.currentTarget)}>
                    <CardTitle name={course.name} />
                    {showDetails && <small>
                      <span className="card-code">{course.code}</span>
                      {card.types.map(type => <b key={type}>{type}</b>)}
                      {course.format === '실험' && <b className="lab-badge">실험</b>}
                      {mode === 'annual' && <span className="section-count">{card.sections}분반</span>}
                    </small>}
                  </button>
                })}
              </section>
            })}
          </div>
        </div>
      </div>
    </> : <div className="empty"><strong>조건에 맞는 로드맵 과목이 없습니다.</strong><button onClick={clearFilters}>검색·필터 초기화</button></div>}
    {extra.length > 0 && <div className="extra-courses"><h3>로드맵 외 수강편람 과목</h3>{extra.map(course =>
      <button key={course.id} aria-haspopup="dialog" onClick={e => openCourse(course.id, e.currentTarget)}>{course.name} <small>{course.code}</small> <span aria-hidden="true">›</span></button>)}</div>}
  </section>
}
