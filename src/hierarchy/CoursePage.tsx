import { Fragment, useEffect, useRef, useState } from 'react'
import { choices, columnOf, columns, countOf, depthOf, lanesOf } from './board.ts'
import { after, before, coursesIn, links, nodeById, promisesOf, termLabel, termsLabel, type CourseNode, type Home } from './courses.ts'
import { layerById, layers, stateOf, type Layer, type LayerId } from './layers.ts'
import { LayerButton, useSteps } from './LayerButton.tsx'
import { To } from './route.tsx'
import { Term, TermList } from './Terms.tsx'
import { Wires } from './Wires.tsx'

interface View { focus: LayerId; selected?: string; related: Set<string> }

/** Course names carry no spaces, so mark the ends of words where a line may break. */
const wordEnd = /(?<=및|과학의|IC|MPU설계|시스템|반도체|소자(?!모)|모델링|아날로그|디지털|회로|아키텍처|소프트웨어|컴퓨터)(?=.{2})/
const breakable = (name: string) => name.split(wordEnd).map((word, i) => <Fragment key={i}>{i > 0 && <wbr/>}{word}</Fragment>)

function Course({ course, home, lanes, focus, selected, related }: { course: CourseNode; home: Home; lanes?: Map<string, number> } & View) {
  const column = columnOf(course.id), lane = lanes?.get(course.id), open = home === focus
  // A course alone in its semester may use the height of every lane, except as a card.
  const alone = lanes && [...lanes.keys()].filter(id => columnOf(id) === column).length === 1
  const span = lanes && alone && !open ? Math.max(...lanes.values()) - lane! + 1 : 1
  const depth = depthOf(course.id, focus) ?? (course.near.includes(focus) ? 'near' : '')
  return <li style={lane ? { gridColumn: column, gridRow: `${lane} / span ${span}` } : undefined}>
    <To className={`course ${depth}${related.has(course.id) ? ' related' : ''}`} data-course={course.id}
      route={{ page: 'courses', layer: focus, course: course.id }} aria-current={selected === course.id || undefined}>
      <span className="when">{termsLabel(course.terms)}</span>
      <b>{breakable(course.name)}</b>
      {course.type === '전필' && <span className="must" title="전공필수"><span aria-hidden="true">필</span><span className="sr">전공필수</span></span>}
      {open && <span className="about">{course.about}</span>}
    </To>
  </li>
}

/** Terms rise out of the closed layer right above the courses that teach them. */
function Promises({ layer, focus }: { layer: LayerId; focus: LayerId }) {
  const teachers = coursesIn(layer).filter(course => depthOf(course.id, focus) === 'promise')
  return <div className="promises">{columns.map((_, i) => {
    const pins = teachers.filter(course => columnOf(course.id) === i + 1)
      .flatMap(course => promisesOf(course.id, focus).flatMap(boundary => boundary.pins))
    return pins.length > 0 && <p key={i} style={{ gridColumn: i + 2 }}>
      <TermList pins={pins}/><span className="legs" aria-hidden="true">{pins.map(pin => <i key={pin.term}/>)}</span>
    </p>
  })}</div>
}

function Row({ layer, view }: { layer: Layer; view: View }) {
  const state = stateOf(layer.id, view.focus), lanes = lanesOf(layer.id)
  return <section className={`line ${state}`} data-home={layer.id} style={{ viewTransitionName: `layer-${layer.id}` }}>
    {state === 'below' && <Promises layer={layer.id} focus={view.focus}/>}
    <div className="body">
      <h2 className="name"><LayerButton layer={layer} page="courses" open={state === 'open'}/>
        {state === 'open' && <span className="depth">깊게</span>}{state === 'below' && <span className="depth">약속만</span>}</h2>
      <ul>{coursesIn(layer.id).map(course => <Course key={course.id} course={course} home={layer.id} lanes={lanes} {...view}/>)}</ul>
    </div>
  </section>
}

function Board({ focus, selected }: { focus: LayerId; selected?: string }) {
  const step = useSteps('courses')
  const [pointed, setPointed] = useState<string>()
  const active = pointed ?? selected
  const shown = links.filter(({ from, to }) => columnOf(to) > 0 && (active ? from === active || to === active
    : columnOf(from) > 0 && [from, to].some(id => nodeById.get(id)!.home === focus)))
  const view: View = { focus, selected, related: new Set(active ? shown.flatMap(link => [link.from, link.to]) : []) }
  const lanes = lanesOf('base')
  const point = (event: { target: EventTarget }) =>
    setPointed((event.target as Element).closest<HTMLElement>('[data-course]')?.dataset.course)

  return <section className="board" aria-label="과목 계층" onKeyDown={step}
    onPointerOver={point} onPointerLeave={() => setPointed(undefined)} onFocus={point} onBlur={() => setPointed(undefined)}>
    <div className="terms" aria-hidden="true">{columns.map((term, i) => <span key={i} data-column={i + 1}>{termLabel(term)}</span>)}</div>
    {[...layers].reverse().map(layer => <Row key={layer.id} layer={layer} view={view}/>)}
    <section className="line base" data-home="base"><div className="body">
      <h2 className="name">기초</h2>
      <ul>{coursesIn('base').filter(course => columnOf(course.id) > 0).map(course =>
        <Course key={course.id} course={course} home="base" lanes={lanes} {...view}/>)}</ul>
    </div></section>
    <section className="line base first" data-home="first"><div className="body">
      <h2 className="name">1학년</h2>
      <ul>{[...coursesIn('base'), ...coursesIn('all')].filter(course => columnOf(course.id) < 1).map(course =>
        <Course key={course.id} course={course} home={course.home} {...view}/>)}</ul>
    </div></section>
    <section className="through"><h2>모든 층</h2>
      <ul>{coursesIn('all').filter(course => columnOf(course.id) > 0).map(course =>
        <Course key={course.id} course={course} home="all" {...view}/>)}</ul>
    </section>
    <Wires links={shown} focus={focus}/>
  </section>
}

function Dock({ course, focus, close }: { course: CourseNode; focus: LayerId; close: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    heading.current!.focus({ preventScroll: true })
    document.querySelector(`[data-course="${course.id}"]`)!.scrollIntoView({ block: 'nearest' })
  }, [course.id])
  useEffect(() => {
    const escape = (event: KeyboardEvent) => event.key === 'Escape' && close()
    document.addEventListener('keydown', escape)
    return () => document.removeEventListener('keydown', escape)
  }, [close])

  const depth = depthOf(course.id, focus), home = layerById.get(course.home as LayerId)
  const here = `${layerById.get(focus)!.name}에 서면`
  const stance = depth === 'full' ? `${here} 깊게 듣는 과목입니다.`
    : depth === 'promise' ? `${here} 약속만 가져오면 되는 과목입니다.`
    : depth === 'skip' ? `${here} 이름만 알아도 되는 과목입니다.`
    : course.home === 'all' ? '모든 층을 지나는 과목입니다.'
    : course.home === 'base' ? (course.near.includes(focus) ? `${here} 자주 꺼내 쓰는 기초입니다.` : '모든 층을 받치는 기초 과목입니다.')
    : `${home!.name} 층의 과목입니다.`
  const gives = promisesOf(course.id, depth === 'promise' ? focus : undefined)
  const neighbours = (title: string, list: CourseNode[]) => list.length > 0 && <div>
    <h3>{title}</h3>
    <ul>{list.map(({ id, name }) => <li key={id}><To route={{ page: 'courses', layer: focus, course: id }}>{name}</To></li>)}</ul>
  </div>

  return <aside className="dock" aria-label="고른 과목"><div className="wrap">
    <div className="card">
      <h2 ref={heading} tabIndex={-1}>{course.name}</h2>
      <p className="meta">{[course.code, course.terms.length ? termsLabel(course.terms) : null, course.type, course.credits && `${course.credits}학점`].filter(Boolean).join(', ')}</p>
      <p>{course.about}</p>
      <p className="ways">
        {course.code && <a href={`roadmap/#/course/${course.id}`}>개설 이력</a>}
        {home && <To route={{ page: 'layers', layer: home.id }}>전공 Hierarchy에서 {home.name} 보기</To>}
      </p>
    </div>
    <div className="stance">
      <h3>{stance}</h3>
      {depth === 'promise'
        ? <dl>{gives.flatMap(({ pins }) => pins).map(pin => <div key={pin.term}><dt><Term>{pin.term}</Term></dt><dd><Term>{pin.note}</Term></dd></div>)}</dl>
        : gives.map(({ upper, pins }) => <p key={upper}><b>{layerById.get(upper)!.name}에 주는 약속</b><TermList pins={pins}/></p>)}
    </div>
    <div className="kin">{neighbours('앞선 과목', before(course.id))}{neighbours('이어지는 과목', after(course.id))}</div>
    <button type="button" className="close" onClick={close} aria-label="닫기">✕</button>
  </div></aside>
}

export function CoursePage({ focus, selected, close }: { focus: LayerId; selected?: string; close: () => void }) {
  const { name } = layerById.get(focus)!
  return <main className={selected ? 'wrap docked' : 'wrap'}>
    <div className="intro">
      <h1 tabIndex={-1}>과목마다 깊이가 달라도 됩니다</h1>
      <p>회로이론은 2학년 1학기, 반도체공정론은 3학년 2학기에 열립니다. 아래층을 다 배우기 전에 위층부터 시작하는 셈입니다.
        약속만 알아도 위층에 설 수 있기 때문입니다.</p>
    </div>
    <div className="tally">
      <p><b>{name}</b>에 서면</p>
      <dl>
        <div className="full"><dt>깊게</dt><dd>{countOf('full', focus)}과목</dd></div>
        <div className="promise"><dt>약속만</dt><dd>{countOf('promise', focus)}과목</dd></div>
        <div className="skip"><dt>이름만</dt><dd>{countOf('skip', focus)}과목</dd></div>
      </dl>
      <p className="hint"><span className="must" aria-hidden="true">필</span>전공필수</p>
      <p className="hint">층 이름을 누르면 그 층에 섭니다</p>
    </div>
    <Board focus={focus} selected={selected}/>

    <section className="choices" aria-labelledby="choices">
      <h2 id="choices">아래층에서 한 과목만 고른다면</h2>
      <p>바로 아래층의 약속을 가장 많이 알려 주는 과목입니다. 빈 다리는 다른 과목에서 채웁니다.</p>
      <ol>{[...choices].reverse().map(({ boundary: { lower, upper, pins }, course, covered }) => <li key={lower + upper}>
        <p className="stand">{layerById.get(upper)!.name}</p>
        <p className="pick"><To route={{ page: 'courses', layer: upper, course: course.id }}>{course.name}</To>
          <span>{layerById.get(lower)!.name}, {termsLabel(course.terms)}</span></p>
        <ul className="pins">{pins.map(pin => <li key={pin.term} className={covered.includes(pin) ? undefined : 'empty'}>
          <b><Term>{pin.term}</Term></b>{!covered.includes(pin) && <span>{nodeById.get(pin.courses[0])!.name}</span>}</li>)}</ul>
      </li>)}</ol>
    </section>
    {selected && <Dock course={nodeById.get(selected)!} focus={focus} close={close}/>}
  </main>
}
