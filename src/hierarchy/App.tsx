import { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { sources } from '../curriculum.ts'
import { CoursePage } from './CoursePage.tsx'
import { LayerPage } from './LayerPage.tsx'
import { layerById, rows, stateOf, type LayerId } from './layers.ts'
import { hrefOf, readRoute, Router, To, type Route } from './route.tsx'

const pages = { layers: '전공 Hierarchy', courses: '과목 Hierarchy' }

/** The stack in seven strokes: outlined above, blue where you stand, black below. */
function Mark({ focus }: { focus: LayerId }) {
  return <svg className="mark" viewBox="0 0 30 34" aria-hidden="true">{rows.flatMap((row, r) => row.map((layer, i) => {
    const state = stateOf(layer.id, focus)
    return <rect key={layer.id} x={i * 16} y={r * 5} width={row.length > 1 ? 14 : 30} height="4"
      fill={state === 'open' ? 'var(--metal)' : state === 'below' || state === 'deep' ? 'var(--ink)' : 'var(--line)'}/>
  }))}</svg>
}

export function App() {
  const [route, setRoute] = useState(() => readRoute(location.hash))
  const { page, layer, course } = route
  const last = useRef(route)

  /** Named layers move to their new place instead of jumping, within a page and between the two. */
  const show = useCallback((next: Route) => {
    const update = () => {
      flushSync(() => setRoute(next))
      if (next.page !== last.current.page) {
        scrollTo(0, 0)
        if (!document.activeElement || document.activeElement === document.body) document.querySelector('h1')!.focus({ preventScroll: true })
      }
      last.current = next
    }
    const moves = next.page !== last.current.page || next.layer !== last.current.layer
    if (!moves || matchMedia('(prefers-reduced-motion: reduce)').matches || !('startViewTransition' in document)) update()
    else document.startViewTransition(update).ready.catch(() => {}) // a hidden tab skips the motion
  }, [])
  const go = useCallback((next: Route) => {
    if (hrefOf(next) === location.hash) return
    const now = last.current, opens = !!next.course && !now.course
    if (next.page !== now.page || opens) history.pushState({ opened: opens }, '', hrefOf(next))
    else history.replaceState(next.course ? history.state : null, '', hrefOf(next))
    show(next)
  }, [show])
  const close = useCallback(() => {
    const { course: closing, ...rest } = last.current
    if (history.state?.opened) history.back()
    else go(rest)
    document.querySelector<HTMLElement>(`[data-course="${closing}"]`)?.focus({ preventScroll: true })
  }, [go])

  useEffect(() => {
    const sync = () => {
      if (location.hash.startsWith('#/course/')) location.reload() // an old roadmap link, which index.html sends on
      else show(readRoute(location.hash))
    }
    addEventListener('popstate', sync)
    return () => removeEventListener('popstate', sync)
  }, [show])
  useEffect(() => {
    document.title = `${pages[page]}: ${layerById.get(layer)!.name} · 연세대학교 시스템반도체공학과`
  }, [page, layer])

  return <Router value={go}>
    <header className="top"><div className="wrap">
      <To className="brand" route={{ page: 'layers', layer }}><Mark focus={layer}/><span>연세대학교 <b>시스템반도체공학과</b></span></To>
      <nav aria-label="페이지">{(['layers', 'courses'] as const).map(id =>
        <To key={id} route={{ page: id, layer }} aria-current={page === id ? 'page' : undefined}>{pages[id]}</To>)}</nav>
      <a className="semesters" href="roadmap/">학기별 로드맵</a>
    </div></header>
    {page === 'layers' ? <LayerPage focus={layer}/> : <CoursePage focus={layer} selected={course} close={close}/>}
    <footer className="wrap notes">
      <p>층 구분과 약속, 열어 볼 때는 공부를 돕기 위한 정리이며 학과의 공식 분류가 아닙니다. 과목 설명은 학과 교과소개를 줄여 썼습니다.
        과목을 잇는 선은 선수과목 규정이 아니므로 수강 전에 수강편람을 확인하세요.</p>
      <p><a href={sources.department} target="_blank" rel="noreferrer">학과 교과소개</a> <a href={sources.catalog} target="_blank" rel="noreferrer">수강편람</a></p>
    </footer>
  </Router>
}
