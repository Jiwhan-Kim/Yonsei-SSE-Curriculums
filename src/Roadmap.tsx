import { useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { categories, categoryName, courseById } from './curriculum'
import type { Card, Mode, selectRoadmap } from './curriculum'

interface Props {
  model: ReturnType<typeof selectRoadmap>
  mode: Mode
  year: number
  selected: string | null
  openCourse: (id: string, trigger: HTMLButtonElement) => void
  clearFilters: () => void
}
type Line = { from: string; to: string; d: string }
const grades = [1, 2, 3, 4]
const column = (card: Card) => (card.grade - 1) * 2 + card.semester
const phoneQuery = window.matchMedia('(max-width: 700px)')
function subscribeToWidth(notify: () => void) {
  phoneQuery.addEventListener('change', notify)
  return () => phoneQuery.removeEventListener('change', notify)
}

export function Roadmap({ model, mode, year, selected, openCourse, clearFilters }: Props) {
  const { extra, totals } = model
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
  const visibleLanes = [...new Set(cards.map(card => card.lane))].sort((a,b) => a-b)
  const distinct = new Set(model.cards.map(card => card.courseId)).size

  useLayoutEffect(() => {
    const root = grid.current
    if (!root || !drawLines) { setLines([]); return }
    const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-slot]')]
    const measure = () => {
      const origin = root.getBoundingClientRect()
      const boxes = new Map(buttons.map(button => [button.dataset.slot!, button.getBoundingClientRect()]))
      const paths = edges.map(({ from, to }) => {
        const a = boxes.get(from)!, b = boxes.get(to)!
        const x1 = a.right - origin.left, x2 = b.left - origin.left
        const y1 = a.top + a.height / 2 - origin.top, y2 = b.top + b.height / 2 - origin.top
        const gap = x2 - x1
        const middle = (x1 + x2) / 2
        let d = `M${x1} ${y1} H${middle} V${y2} H${x2}`
        // Long links use an inter-row gutter so they never run through an intervening card.
        if (gap > a.width) {
          const gutter = (y2 < y1 ? a.top - 4 : a.bottom + 4) - origin.top
          d = `M${x1} ${y1} h6 V${gutter} H${x2 - 6} V${y2} H${x2}`
        }
        return { from, to, d }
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
        <h2 id="board-title">{mode === 'roadmap' ? '학기별 권장 과목' : `${year}학년도 개설 과목`}</h2>
        <span aria-live="polite">{distinct}과목</span>
      </div>
      <label className="line-toggle"><input type="checkbox" checked={drawLines} onChange={e => setDrawLines(e.target.checked)} /><span className="switch" aria-hidden="true" />연결선 표시</label>
    </div>
    <div className="legend" aria-label="교과 분야 범례">
      {Object.entries(categories).map(([id, name]) => <span key={id} data-field={id}><i className="field-mark" />{name}</span>)}
      {model.cards.some(card => !courseById.get(card.courseId)!.category) && <span><i className="field-mark" />분야 미지정</span>}
    </div>
    {mode === 'annual' && <p className="term-summary">{year}학년도 학과 개설 기록 · 1학기 {totals[0]}분반 · 2학기 {totals[1]}분반
      {totals.includes(0) && ' · 0건인 학기는 이 자료에서 확인된 학과 개설 기록이 없습니다.'}</p>}
    {cards.length > 0 ? <>
      <div className="grade-jump" aria-label="학년으로 이동">{grades.map(g => <button type="button" key={g} aria-pressed={shownGrade === g} disabled={!availableGrades.includes(g)} onClick={() => {
        setGrade(g)
        scroller.current?.scrollTo({ top: 0 })
      }}>{g}학년</button>)}</div>
      <div className="map-scroll" ref={scroller} role="region" aria-label="학기별 과목 로드맵" tabIndex={0}>
        <div className="map-width">
          <div className="map-header">{(isPhone ? [shownGrade] : grades).map(g => <div className="year-head" key={g}>
            <strong>{g}학년</strong><div><span>1학기</span><span>2학기</span></div>
          </div>)}</div>
          <div className="course-grid" ref={grid}>
            <svg className="connections" aria-hidden="true">{lines.map(line => <path key={line.from + line.to} d={line.d}
              className={line.from === active || line.to === active ? 'active-link' : undefined} />)}</svg>
            {cards.map(card => {
              const course = courseById.get(card.courseId)!
              return <button key={card.id} type="button" data-slot={card.id} data-field={course.category}
                aria-label={`${course.name}, ${course.code ?? '참고 과목'}, ${categoryName(course)}, ${card.grade}학년 ${card.semester}학기${card.sections ? ', ' + card.sections + '개 분반' : ''}`}
                aria-haspopup="dialog" title={categoryName(course)}
                className={`course-card ${adjacent.has(card.id) ? 'related' : ''} ${active === card.id || selected === card.courseId ? 'selected' : ''}`}
                style={{ gridColumn: isPhone ? card.semester : column(card), gridRow: visibleLanes.indexOf(card.lane) + 1 }}
                onMouseEnter={() => setHover(card.id)} onMouseLeave={() => setHover(null)}
                onFocus={() => { setHover(null); setFocus(card.id) }} onBlur={() => setFocus(null)}
                onClick={e => openCourse(course.id, e.currentTarget)}>
                <strong>{course.name}</strong>
                <small><i className="field-mark" />{course.code ?? '참고 과목'}{card.sections > 0 && <b>{card.sections}분반</b>}</small>
              </button>
            })}
          </div>
        </div>
      </div>
      <div className="board-foot"><span className="info-icon" aria-hidden="true">i</span> 연결선은 학과 도식에 표시된 연관 과목을 나타냅니다.</div>
    </> : <div className="empty"><strong>조건에 맞는 로드맵 과목이 없습니다.</strong><button onClick={clearFilters}>검색·필터 초기화</button></div>}
    {extra.length > 0 && <div className="extra-courses"><h3>로드맵 외 수강편람 과목</h3>{extra.map(course =>
      <button key={course.id} aria-haspopup="dialog" onClick={e => openCourse(course.id, e.currentTarget)}>{course.name} <small>{course.code}</small> <span aria-hidden="true">›</span></button>)}</div>}
  </section>
}
