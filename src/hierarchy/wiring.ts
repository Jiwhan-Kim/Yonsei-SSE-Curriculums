/**
 * Manhattan routing for the course board, free of the DOM so it can be tested.
 * Vertical runs use the gutters between semesters. Horizontal runs use a lane that is empty, or the gap above the
 * target's layer, so a wire never crosses a course. As in a schematic, only a dot means two wires meet.
 */
export type Point = [x: number, y: number]
export interface Spot {
  home: string
  column: number
  lane: number
  left: number
  right: number
  top: number
  /** Where wires attach, level with the course name. */
  y: number
  card: boolean
}
export interface Link { from: string; to: string }
export interface Wire extends Link { points: Point[] }
export interface Board {
  spots: Map<string, Spot>
  /** The x of the gutter to the right of each column; column 0 is the row label. */
  gutters: number[]
  /** The y of the gap above each layer. */
  gaps: Map<string, number>
}

const step = 5

export function route({ spots, gutters, gaps }: Board, links: Link[]): Wire[] {
  const taken = new Set([...spots.values()].map(spot => `${spot.home}/${spot.lane}/${spot.column}`))
  const clear = (spot: Spot, from: number, to: number) => {
    for (let column = from; column < to; column++) if (taken.has(`${spot.home}/${spot.lane}/${column}`)) return false
    return true
  }
  const plans = links.map(link => {
    const a = spots.get(link.from)!, b = spots.get(link.to)!
    const first = a.column < 1, out = first ? 0 : a.column, into = b.column - 1
    const direct = !first && (out === into || clear(b, a.column + 1, b.column))
    const late = !first && !direct && clear(a, a.column + 1, b.column)
    const gap = first ? 'first' : direct || late ? undefined : b.home
    return { ...link, a, b, first, gap, enter: direct ? out : into, leave: late ? into : out }
  })
  type Plan = typeof plans[number]

  // One source keeps one track in every gap it uses.
  const inGap = new Map<string, string[]>()
  for (const { gap, from } of plans) if (gap && !inGap.get(gap)?.includes(from)) inGap.set(gap, [...inGap.get(gap) ?? [], from])
  const level = (gap: string, from: string) => {
    const users = inGap.get(gap)!
    return gaps.get(gap)! + (users.indexOf(from) - (users.length - 1) / 2) * step
  }

  // Leave a little lower when the next course is entered by someone else at the same height.
  const lower = ({ from, a }: Plan) => plans.some(other => other.from !== from && other.enter === a.column &&
    other.b.home === a.home && other.b.lane === a.lane && !plans.some(own => own.from === from && own.to === other.to))
  const starts = new Map(plans.map(plan => [plan.from, plan.a.y + (lower(plan) ? (plan.a.card ? 14 : 6) : 0)]))

  // Order the tracks of a gutter so that as few wires as possible cross.
  interface Run { from: string; left: number[]; right: number[] }
  const runs = gutters.map(() => new Map<string, Run>())
  const add = (gutter: number, from: string, left: number, right: number) => {
    const run = runs[gutter].get(from) ?? { from, left: [], right: [] }
    run.left.push(left); run.right.push(right)
    runs[gutter].set(from, run)
  }
  for (const plan of plans) {
    const start = starts.get(plan.from)!
    if (!plan.gap) add(plan.enter, plan.from, start, plan.b.y)
    else {
      const middle = level(plan.gap, plan.from)
      if (!plan.first) add(plan.leave, plan.from, start, middle)
      add(plan.enter, plan.from, middle, plan.b.y)
    }
  }
  const crossings = (order: Run[]) => order.reduce((sum, run, i) => sum + order.slice(i + 1).reduce((more, next) => {
    const within = (y: number, { left, right }: Run) => y > Math.min(...left, ...right) && y < Math.max(...left, ...right)
    return more + next.left.filter(y => within(y, run)).length + run.right.filter(y => within(y, next)).length
  }, 0), 0)
  const orders = <T,>(items: T[]): T[][] => items.length < 2 ? [items]
    : items.flatMap((item, i) => orders(items.filter((_, j) => j !== i)).map(rest => [item, ...rest]))
  const tracks = runs.map(run => {
    const best = orders([...run.values()]).reduce((a, b) => crossings(b) < crossings(a) ? b : a)
    return new Map(best.map(({ from }, i) => [from, (i - (best.length - 1) / 2) * step]))
  })
  const x = (gutter: number, from: string) => gutters[gutter] + tracks[gutter].get(from)!

  return plans.map(({ from, to, a, b, first, gap, enter, leave }) => {
    const start = starts.get(from)!, end: Point = [b.left - (b.card ? 0 : 6), b.y]
    const entry = x(enter, from)
    if (!gap) return { from, to, points: [[a.right, start], [entry, start], [entry, b.y], end] }
    const middle = level(gap, from)
    const head: Point[] = first ? [[(a.left + a.right) / 2, a.top], [(a.left + a.right) / 2, middle]]
      : [[a.right, start], [x(leave, from), start], [x(leave, from), middle]]
    return { from, to, points: [...head, [entry, middle], [entry, b.y], end] }
  })
}

/** Corners that sit on another wire with the same source or target: the places a schematic marks with a dot. */
export function junctions(wires: Wire[]): Point[] {
  const found = new Map<string, Point>()
  const bends = ({ points }: Wire) => points.slice(1, -1).filter((point, i) =>
    (points[i][0] === point[0]) !== (point[0] === points[i + 2][0]))
  const between = (value: number, a: number, b: number) => value > Math.min(a, b) && value < Math.max(a, b)
  for (const wire of wires) for (const other of wires) {
    if (wire === other || (wire.from !== other.from && wire.to !== other.to)) continue
    for (const [x, y] of bends(wire)) {
      const on = other.points.slice(1).some(([x2, y2], i) => {
        const [x1, y1] = other.points[i]
        return (y1 === y2 && y === y1 && between(x, x1, x2)) || (x1 === x2 && x === x1 && between(y, y1, y2))
      })
      const splits = !on && bends(other).some(([bx, by]) => bx === x && by === y) && turn(wire, x, y) !== turn(other, x, y)
      if (on || splits) found.set(`${x}/${y}`, [x, y])
    }
  }
  return [...found.values()]
}
function turn({ points }: Wire, x: number, y: number) {
  const i = points.findIndex(point => point[0] === x && point[1] === y)
  const [before, after] = [points[i - 1], points[i + 1]]
  return `${Math.sign(before[0] - x)}${Math.sign(before[1] - y)}/${Math.sign(after[0] - x)}${Math.sign(after[1] - y)}`
}
