import assert from 'node:assert/strict'
import test from 'node:test'
import { courses, historyOf } from '../src/curriculum.ts'
import { bestCourse, choices, columnOf, countOf, depthOf, lanesOf } from '../src/hierarchy/board.ts'
import { after, before, coursesIn, links, nodeById, nodes, promisesOf, termsLabel } from '../src/hierarchy/courses.ts'
import { boundaries, boundaryOf, groundOf, layerById, layers, rows, stateOf } from '../src/hierarchy/layers.ts'
import { junctions, route } from '../src/hierarchy/wiring.ts'

const no = id => layerById.get(id).no

test('nine layers stand on each other in the planned order', () => {
  assert.deepEqual(layers.map(layer => [layer.no, layer.needs.map(no)]),
    [[1, []], [2, []], [3, [1, 2]], [4, [1, 2]], [5, [3, 4]], [6, [5]], [7, [6]], [8, [7]], [9, [8]]])
  assert.deepEqual(rows.map(row => row.map(layer => layer.no)), [[9], [8], [7], [6], [5], [3, 4], [1, 2]])
  assert.deepEqual([...groundOf('architecture')].map(no).sort(), [1, 2, 3, 4, 5, 6])
})

test('only the layer directly below shows its promises, everything deeper stays closed', () => {
  const states = focus => Object.fromEntries(layers.map(layer => [layer.id, stateOf(layer.id, focus)]))
  assert.deepEqual(states('analog'), { fabrication: 'below', device: 'below', analog: 'open', digital: 'side',
    layout: 'above', microarchitecture: 'far', architecture: 'far', os: 'far', software: 'far' })
  assert.deepEqual(states('os'), { fabrication: 'deep', device: 'deep', analog: 'deep', digital: 'deep',
    layout: 'deep', microarchitecture: 'deep', architecture: 'below', os: 'open', software: 'above' })
})

test('every boundary has one contract, and its courses belong to the lower layer', () => {
  const edges = layers.flatMap(({ id, needs }) => needs.map(lower => `${lower}/${id}`)).sort()
  assert.deepEqual(boundaries.map(({ lower, upper }) => `${lower}/${upper}`).sort(), edges)
  for (const { lower, upper, pins, peek } of boundaries) {
    assert.ok(boundaryOf(lower, upper) && peek)
    assert.equal(pins.length, 4)
    assert.equal(new Set(pins.map(pin => pin.term)).size, 4)
    for (const { term, note, courses: teachers } of pins) {
      assert.ok(note && teachers.length, term)
      for (const id of teachers) assert.equal(nodeById.get(id)?.home, lower, `${term}: ${id}`)
    }
  }
})

test('all catalog courses have one home and a semester, and links run forward in time', () => {
  assert.deepEqual(nodes.map(node => node.id).sort(), courses.map(course => course.id).sort())
  for (const { id, home, near, about, terms } of nodes) {
    assert.ok(home === 'base' || home === 'all' || layerById.has(home), id)
    assert.ok(about && terms.length, id)
    if (home !== 'base') assert.deepEqual(near, [], id)
    for (const layer of near) assert.ok(layerById.has(layer), id)
  }
  for (const layer of layers) assert.ok(coursesIn(layer.id).length, layer.id)
  for (const { from, to } of links) {
    assert.ok(columnOf(from) < columnOf(to), `${from} ${to}`)
    assert.ok(after(from).includes(nodeById.get(to)) && before(to).includes(nodeById.get(from)))
  }
})

test('course depth follows the layers of page 1', () => {
  for (const { id, needs } of layers) {
    assert.equal(countOf('full', id), coursesIn(id).length)
    const ground = [...groundOf(id)].flatMap(lower => coursesIn(lower))
    assert.equal(countOf('promise', id) + countOf('skip', id), ground.length)
    for (const course of ground) {
      const promised = needs.includes(course.home) && promisesOf(course.id, id).length > 0
      assert.equal(depthOf(course.id, id), promised ? 'promise' : 'skip', `${course.id} from ${id}`)
    }
  }
  assert.equal(choices.length, boundaries.length)
  for (const boundary of boundaries) {
    const { course, covered } = bestCourse(boundary)
    for (const { courses: teachers } of boundary.pins) for (const id of teachers)
      assert.ok(boundary.pins.filter(pin => pin.courses.includes(id)).length <= covered.length)
    assert.equal(course.home, boundary.lower)
  }
})

// The introduction of page 2 states these two semesters in words.
test('circuits really come before the process course', () => {
  assert.deepEqual(['SYS2101', 'SYS3206'].map(id => [nodeById.get(id).name, termsLabel(nodeById.get(id).terms)]),
    [['회로이론', '2학년 1학기'], ['반도체공정론', '3학년 2학기']])
  assert.ok(historyOf('SYS2101').length && historyOf('SYS3206').length)
})

/** The desktop board in numbers: 142 px cards in the open row, 22 px names elsewhere. */
function layout(focus) {
  const spots = new Map(), gaps = new Map(), boxes = new Map()
  let y = 40
  for (const home of [...layers.map(layer => layer.id).reverse(), 'base', 'first', 'all']) {
    const card = home === focus, height = card ? 160 : 25, lanes = home === 'first' ? new Map() : lanesOf(home)
    gaps.set(home, y - 4)
    if (home === 'first') nodes.filter(node => columnOf(node.id) < 1).forEach((node, i) => place(node, node.home, i, 200 + i * 120, y + 5, 100, 22))
    for (const [id, lane] of lanes) if (columnOf(id) > 0)
      place(nodeById.get(id), home, lane, 200 + (columnOf(id) - 1) * 166, y + (card ? 18 : 5) + (lane - 1) * height, card ? 142 : 100, card ? 146 : 22, card)
    y += Math.max(1, ...lanes.values()) * height + 40
  }
  function place({ id }, home, lane, left, top, width, height, card = false) {
    boxes.set(id, { left, top, right: left + width, bottom: top + height })
    spots.set(id, { home, lane, card, column: columnOf(id), left, right: left + width, top, y: top + (card ? 21 : 11) })
  }
  return { board: { spots, gaps, gutters: [0, 1, 2, 3, 4, 5].map(i => 185 + i * 166) }, boxes }
}
const segments = ({ points }) => points.slice(1).map((point, i) => [points[i], point])
const span = (a, b) => a < b ? [a, b] : [b, a]
/** Length two segments share, or 0 when they only cross. */
function shared([[ax, ay], [bx, by]], [[cx, cy], [dx, dy]]) {
  const upright = ax === bx
  if (upright !== (cx === dx) || (upright ? ax !== cx : ay !== cy)) return 0
  const [a, b] = upright ? span(ay, by) : span(ax, bx), [c, d] = upright ? span(cy, dy) : span(cx, dx)
  return Math.max(0, Math.min(b, d) - Math.max(a, c))
}

test('wires keep clear of courses, and unrelated wires never share a line', () => {
  for (const { id: focus } of layers) {
    const { board, boxes } = layout(focus)
    const later = links.filter(link => columnOf(link.to) > 0)
    const resting = later.filter(link => columnOf(link.from) > 0 && [link.from, link.to].some(id => nodeById.get(id).home === focus))
    const pointed = nodes.map(({ id }) => later.filter(link => link.from === id || link.to === id))
    for (const shown of [resting, ...pointed]) {
      const wires = route(board, shown)
      assert.equal(wires.length, shown.length)
      for (const wire of wires) for (const line of segments(wire)) {
        const [[x1, y1], [x2, y2]] = line, where = `${focus}: ${wire.from} ${wire.to}`
        assert.ok(x1 === x2 || y1 === y2, where)
        for (const [id, box] of boxes) if (id !== wire.from && id !== wire.to) {
          const [left, right] = span(x1, x2), [top, bottom] = span(y1, y2)
          assert.ok(right <= box.left || left >= box.right || bottom <= box.top || top >= box.bottom, `${where} crosses ${id}`)
        }
      }
      for (const a of wires) for (const b of wires) if (a.from !== b.from && a.to !== b.to)
        for (const p of segments(a)) for (const q of segments(b))
          assert.equal(shared(p, q), 0, `${focus}: ${a.from} ${a.to} runs along ${b.from} ${b.to}`)
    }
  }
})

test('a dot marks a real junction, never a crossing', () => {
  const wire = (from, to, ...points) => ({ from, to, points })
  const trunk = wire('a', 'b', [0, 0], [10, 0], [10, 50], [30, 50])
  assert.deepEqual(junctions([trunk, wire('a', 'c', [0, 0], [10, 0], [10, 20], [30, 20])]), [[10, 20]])
  assert.deepEqual(junctions([trunk, wire('a', 'c', [0, 0], [10, 0], [10, -20], [30, -20])]), [[10, 0]])
  assert.deepEqual(junctions([trunk, wire('d', 'b', [0, 90], [20, 90], [20, 50], [30, 50])]), [[20, 50]])
  assert.deepEqual(junctions([trunk, wire('d', 'e', [0, 20], [30, 20])]), [])
  assert.deepEqual(junctions([trunk, wire('d', 'e', [0, 20], [10, 20], [10, 30], [30, 30])]), [])
})
