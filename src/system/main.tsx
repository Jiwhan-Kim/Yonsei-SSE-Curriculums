import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { createRoot } from 'react-dom/client'
import courses from '../data/courses.json' with { type: 'json' }
import { levels, systemCourses, type View } from './levels'
import { levelIndex, neighbors } from './connections'
import { Comparison } from './Comparison'
import { SignalProvider } from './Signals'
import type { Part } from './Inverter'
import { Stack, axis, height } from './Stack'
import { Figure } from './Figure'
import './system.css'
import './comparison.css'

const courseNames = new Map(courses.map(({ id, name }) => [id, name]))
const number = (n: number) => String(n).padStart(2, '0')
const paths = {
  link: 'M5 19 19 5M5 5h14v14',
  up: 'M12 20V4m-7 7 7-7 7 7',
  down: 'M12 4v16m-7-7 7 7 7-7',
  expand: 'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
  close: 'M5 5l14 14M5 19 19 5',
  book: 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6v14',
  layers: 'M12 3 2 8l10 5 10-5-10-5ZM2 12l10 5 10-5M2 16l10 5 10-5',
  right: 'm9 5 7 7-7 7',
}

function Icon({ name }: { name: keyof typeof paths }) {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" aria-hidden="true"><path d={paths[name]} /></svg>
}

function currentView() {
  const [requested, compare] = location.hash.slice(1).split('/compare/')
  const index = levelIndex(requested)
  const active = index < 0 ? 1 : index
  const level = levels[active]
  const analog = !!level.analog && requested.endsWith('/analog')
  const view: View = analog && (level.id === 'layout' || level.id === 'circuit') ? `${level.id}/analog` : level.id
  return { active, analog, view, compare }
}

function Header() {
  return <header>
    <div className="brand">
      <svg width="34" height="36" viewBox="0 0 34 36" fill="currentColor" aria-hidden="true">
        <path d="m17 1 17 9-17 9L0 10Z"/><path d="m0 14 17 9 17-9v5l-17 9L0 19Z" opacity=".8"/>
        <path d="m0 23 17 9 17-9v4L17 36 0 27Z" opacity=".48"/>
      </svg>
      <strong>Silicon Atlas</strong>
      <span>반도체 시스템 탐색기</span>
    </div>
    <a href="../roadmap/">교과 로드맵 <Icon name="link" /></a>
  </header>
}

function App() {
  const [{ active, analog, view, compare }, setView] = useState(currentView)
  const [hover, setHover] = useState<number | null>(null)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const details = useRef<HTMLElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const level = levels[active]
  const example = analog && level.analog ? level.analog : level
  const connections = neighbors(view)
  const comparison = connections.find(item => item.target === compare)
  const trace = connections.find(item => item.edge.topic === 'inverter')

  useEffect(() => {
    function sync() {
      dialog.current?.close()
      setView(currentView())
    }
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  function select(index: number, showAnalog = analog) {
    const next = levels[index]
    if (!next) return
    if (index !== active && window.matchMedia('(min-width: 961px)').matches) window.scrollTo({ top: 0 })
    location.hash = next.id + (next.analog && showAnalog ? '/analog' : '')
  }

  function explore(index: number) {
    select(index)
    if (window.matchMedia('(max-width: 960px)').matches) {
      details.current?.scrollIntoView({ block: 'start' })
    }
  }

  function openComparison(target: View, part?: Part) {
    dialog.current?.close()
    setHover(null)
    history.pushState({ atlasComparison: true, part }, '', `#${view}/compare/${target}`)
    setView(currentView())
  }

  function closeComparison() {
    if (history.state?.atlasComparison) history.back()
    else {
      history.replaceState(null, '', '#' + view)
      setView(currentView())
    }
  }

  return <>
    <Header />
    <main>
      <section className="overview" aria-label="소프트웨어부터 제조 공정까지">
        <div className="stage">
          <Stack active={active} hover={hover} select={explore} highlight={setHover} connected={connections.map(item => item.index)} />
          <nav aria-label="반도체 시스템 계층">
            <div className="limit high"><Icon name="up" /> HIGH LEVEL</div>
            {levels.map(({ title, id, english }, i) =>
              <button key={id} className={`level${i === hover ? ' hover' : ''}`}
                ref={node => { buttons.current[i] = node }}
                style={{ '--y': `${100 * axis(i) / height}%` } as CSSProperties}
                aria-pressed={active === i} onClick={() => explore(i)}
                onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
                onKeyDown={e => {
                  const target = { ArrowUp: i - 1, ArrowDown: i + 1, Home: 0, End: levels.length - 1 }[e.key]
                  if (target === undefined || !levels[target]) return
                  e.preventDefault()
                  buttons.current[target]?.focus()
                  select(target)
                }}>
                <span className="number">{number(i+1)}</span>
                <span className="name">{title}<small lang="en">{english}</small></span>
                <span className="leader" />
              </button>)}
            <div className="limit low"><Icon name="down" /> LOW LEVEL</div>
          </nav>
        </div>
      </section>
      <section className="details" ref={details} aria-label="계층 상세">
        <div className="sheet">
          <div className="pager">
            <span className="counter">LAYER {number(active+1)} <span>/ {number(levels.length)}</span></span>
            <button className="back" onClick={() => {
              buttons.current[active]?.focus({ preventScroll: true })
              window.scrollTo({ top: 0 })
            }}>전체 구조 보기</button>
            <div>
              <button className="icon" disabled={active === 0} aria-label="이전 계층" onClick={() => select(active-1)}><Icon name="up"/></button>
              <button className="icon" disabled={active === levels.length-1} aria-label="다음 계층" onClick={() => select(active+1)}><Icon name="down"/></button>
            </div>
          </div>
          <h1 aria-live="polite">{level.title}</h1>
          {level.analog && <div className="modes">
            <button aria-pressed={!analog} onClick={() => select(active, false)}>디지털</button>
            <button aria-pressed={analog} onClick={() => select(active, true)}>아날로그</button>
          </div>}
          <p className="intro">{example.description}</p>
          <Figure key={example.figure} id={level.id} analog={analog} caption={example.figure} dialog={dialog}
            pick={trace && (part => openComparison(trace.target, part))}
            expand={<button className="icon expand" aria-label="그림 확대" onClick={() => dialog.current?.showModal()}><Icon name="expand" /></button>}
            close={<button className="icon" aria-label="닫기" onClick={() => dialog.current?.close()}><Icon name="close" /></button>} />
          <nav className="relations" aria-label="상하위 계층 연결">
            <h2><Icon name="layers"/>계층 연결</h2>
            {connections.map(({ target, index, edge, up }) => {
              const variant = levels[index].analog ? (target.endsWith('/analog') ? ' · 아날로그' : ' · 디지털') : ''
              return <a href={`#${view}/compare/${target}`} key={target}
                aria-haspopup="dialog"
                onMouseEnter={() => setHover(index)} onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(index)} onBlur={() => setHover(null)}
                onClick={event => {
                  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
                  event.preventDefault()
                  openComparison(target)
                }}>
                <span className="relation-direction"><Icon name={up ? 'up' : 'down'}/>{up ? '상위' : '하위'}</span>
                <span><strong>{levels[index].title}{variant}</strong>{edge.summary}</span>
                <Icon name="right"/>
              </a>
            })}
          </nav>
          <section className="courses" aria-labelledby="related">
            <h2 id="related"><Icon name="book"/>관련 교과목</h2>
            {systemCourses[view].map(id => <a key={id} href={`../roadmap/#/course/${id}`}>
              <span>{id}</span>{courseNames.get(id)}<Icon name="link"/>
            </a>)}
          </section>
        </div>
      </section>
    </main>
    {comparison && <Comparison key={view+compare} edge={comparison.edge} close={closeComparison}/>}
  </>
}

createRoot(document.getElementById('root')!).render(<SignalProvider><App /></SignalProvider>)
