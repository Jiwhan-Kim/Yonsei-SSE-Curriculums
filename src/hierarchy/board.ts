import { before, coursesIn, nodeById, nodes, promisesOf, type Home, type Term } from './courses.ts'
import { boundaries, stateOf, type Boundary, type LayerId } from './layers.ts'

/** Six columns, one per semester from the second year on. First-year courses sit in a strip of their own. */
export const columns: Term[] = [2, 3, 4].flatMap(grade => [1, 2].map(semester => ({ grade, semester })))
export const columnOf = (id: string) => {
  const [{ grade, semester }] = nodeById.get(id)!.terms
  return (grade - 2) * 2 + semester
}

/** A course stays in the lane of the one it follows, so a chain reads as a straight line. */
export function lanesOf(home: Home): Map<string, number> {
  const lanes = new Map<string, number>(), taken = new Set<string>()
  for (const { id } of coursesIn(home)) {
    const free = (lane: number) => !taken.has(`${columnOf(id)}/${lane}`)
    let lane = before(id).map(previous => lanes.get(previous.id)).find(wish => wish && free(wish)) ?? 1
    while (!free(lane)) lane++
    taken.add(`${columnOf(id)}/${lane}`)
    lanes.set(id, lane)
  }
  return lanes
}

/** How deep a course has to go for someone who stands on `focus`. */
export type Depth = 'full' | 'promise' | 'skip'
export function depthOf(id: string, focus: LayerId): Depth | undefined {
  const { home } = nodeById.get(id)!
  if (home === focus) return 'full'
  if (home === 'base' || home === 'all') return undefined
  const state = stateOf(home, focus)
  if (state !== 'below' && state !== 'deep') return undefined
  return promisesOf(id, focus).length ? 'promise' : 'skip'
}
export const countOf = (depth: Depth, focus: LayerId) => nodes.filter(node => depthOf(node.id, focus) === depth).length

/** The single lower course that covers the most promises of a boundary. */
export function bestCourse({ pins }: Boundary) {
  const ids = [...new Set(pins.flatMap(pin => pin.courses))]
  const covered = (id: string) => pins.filter(pin => pin.courses.includes(id))
  const best = ids.reduce((a, b) => covered(b).length > covered(a).length ? b : a)
  return { course: nodeById.get(best)!, covered: covered(best) }
}
export const choices = boundaries.map(boundary => ({ boundary, ...bestCourse(boundary) }))
