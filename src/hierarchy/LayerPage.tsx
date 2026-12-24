import { coursesIn } from './courses.ts'
import { Figure, Glimpse } from './Figure.tsx'
import { boundaries, boundaryOf, layerById, layers, rows, stateOf, type Boundary, type Layer, type LayerId } from './layers.ts'
import { LayerButton, useSteps } from './LayerButton.tsx'
import { To } from './route.tsx'
import { Term, TermList } from './Terms.tsx'

const nameOf = (id: LayerId) => layerById.get(id)!.name
const top = layers[layers.length - 1]
/** Breaks between items only, so "SRAM 셀" stays in one piece. */
const listed = (items: string[]) => items.map(item => item.replaceAll(' ', '\u00a0')).join(', ')

function Pins({ boundary, label, notes }: { boundary: Boundary; label: string; notes?: boolean }) {
  return <ul className="pins" aria-label={label}>{boundary.pins.map(pin => <li key={pin.term}>
    <b><Term>{pin.term}</Term></b>
    {notes && <span><Term>{pin.note}</Term></span>}
  </li>)}</ul>
}

function Open({ layer }: { layer: Layer }) {
  return <>
    <p className="question">{layer.question}</p>
    <dl className="facts">
      <dt>직접 다루는 것</dt><dd>{listed(layer.inside)}</dd>
      <dt>이 층의 과목</dt><dd className="course-links">{coursesIn(layer.id).map(course =>
        <To key={course.id} route={{ page: 'courses', layer: layer.id, course: course.id }}>{course.name}</To>)}</dd>
    </dl>
    <figure><Figure id={layer.id}/><figcaption>이 층에서 5 + 3은 {layer.scene}입니다.</figcaption></figure>
  </>
}

function Lid({ layer, peek }: { layer: Layer; peek: string }) {
  return <>
    <p className="covered"><span>덮어 둘 것</span>{listed(layer.inside)}</p>
    <div className="peek"><Glimpse id={layer.id}/><p><span>열어 볼 때</span>{peek}</p></div>
  </>
}

/** Neighbours share the ground but not the contract: a current source for one is a switch for the other. */
function Beside({ layer }: { layer: Layer }) {
  const grounds = boundaries.filter(boundary => boundary.upper === layer.id)
  return <div className="beside">
    <p>{grounds.length ? '같은 아래층에서 다른 약속을 가져갑니다.' : '옆 층입니다. 위층에서 만날 때까지 서로 몰라도 됩니다.'}</p>
    {grounds.map(({ lower, pins }) => <p key={lower}><b>{nameOf(lower)}</b><TermList pins={pins}/></p>)}
  </div>
}

/** The heading keeps its place in the tree in every state, so focus survives opening and closing. */
function Block({ layer, focus }: { layer: Layer; focus: LayerId }) {
  const state = stateOf(layer.id, focus)
  const down = boundaryOf(layer.id, focus), up = boundaryOf(focus, layer.id)
  return <section className={`block ${state}`} style={{ viewTransitionName: `layer-${layer.id}` }}>
    {down && <Pins boundary={down} label={`${layer.name}에서 가져올 것`} notes/>}
    <div className="body">
      <h2 className="name"><LayerButton layer={layer} page="layers" open={state === 'open'}/></h2>
      {state === 'open' && <Open layer={layer}/>}
      {down && <Lid layer={layer} peek={down.peek}/>}
      {up && <><span className="takes">가져가는 것</span><Pins boundary={up} label={`${layer.name} 층이 가져가는 것`}/></>}
      {state === 'side' && <Beside layer={layer}/>}
      {state === 'far' && layer === top && <span className="hint">층을 누르면 그 층이 열립니다</span>}
    </div>
  </section>
}

function Stack({ focus }: { focus: LayerId }) {
  return <section className="stack" aria-label="전공 계층" onKeyDown={useSteps('layers')}>
    {rows.map(row => <div key={row[0].id} className="row" data-open={row.findIndex(layer => layer.id === focus) + 1 || undefined}>
      {row.map(layer => <Block key={layer.id} layer={layer} focus={focus}/>)}
    </div>)}
    <p className="ground"><b>기초</b>수학, 물리, 화학, 컴퓨팅이 모든 층을 받칩니다.</p>
  </section>
}

export function LayerPage({ focus }: { focus: LayerId }) {
  return <main className="wrap">
    <div className="intro">
      <h1 tabIndex={-1}>모든 층을 다 알 필요는 없습니다</h1>
      <p>OP AMP 칩을 쓸 때는 속의 트랜지스터 대신 다리 여덟 개의 약속만 봅니다. 전공도 같습니다.
        아래층에서는 약속만 가져오고 나머지는 덮어 두세요.</p>
    </div>
    <Stack focus={focus}/>
    <p className="onward"><To route={{ page: 'courses', layer: focus }}>{nameOf(focus)} 층을 과목으로 보기</To></p>

    <section className="scenes" aria-labelledby="scenes">
      <h2 id="scenes">5 + 3은 층마다 다르게 보입니다</h2>
      <p>아홉 그림은 모두 같은 덧셈입니다. 노란색이 그 층에서 덧셈이 일어나는 곳입니다.</p>
      <ol>{[...layers].reverse().map(layer => <li key={layer.id}>
        <Figure id={layer.id}/>
        <h3><To route={{ page: 'layers', layer: layer.id }}><span className="no">{layer.no}</span>{layer.name}</To></h3>
        <p>{layer.scene}</p>
      </li>)}</ol>
    </section>

    <section className="contracts" aria-labelledby="contracts">
      <h2 id="contracts">층 사이의 약속 모아 보기</h2>
      <table>
        <thead><tr><th scope="col">경계</th><th scope="col">가져올 것</th><th scope="col">열어 볼 때</th></tr></thead>
        <tbody>{[...boundaries].reverse().map(({ lower, upper, pins, peek }) => <tr key={lower + upper}>
          <th scope="row">{nameOf(lower)} <span aria-hidden="true">→</span><span className="sr">에서</span> {nameOf(upper)}</th>
          <td><TermList pins={pins}/></td>
          <td>{peek}</td>
        </tr>)}</tbody>
      </table>
    </section>
  </main>
}
