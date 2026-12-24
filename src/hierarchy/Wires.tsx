import { useLayoutEffect, useRef, useState } from 'react'
import { columnOf, lanesOf } from './board.ts'
import { nodes } from './courses.ts'
import type { LayerId } from './layers.ts'
import { junctions, route, type Board, type Link, type Point, type Spot, type Wire } from './wiring.ts'

/** Reads the positions the router needs from the laid out board. Empty while the board is a plain list. */
function measure(board: HTMLElement): Board | undefined {
  const origin = board.getBoundingClientRect()
  const heads = [...board.querySelectorAll('[data-column]')].map(head => head.getBoundingClientRect())
  if (!heads[0].width) return undefined
  const at = (value: number, from: number) => Math.round(value - from)
  const spots = new Map<string, Spot>()
  for (const { id, home } of nodes) {
    const item = board.querySelector<HTMLElement>(`[data-course="${id}"]`)!, box = item.getBoundingClientRect()
    const card = !!item.closest('.open'), top = at(box.top, origin.top)
    spots.set(id, {
      home, card, top, column: columnOf(id), lane: lanesOf(home).get(id)!,
      left: at(box.left, origin.left), right: at(box.right, origin.left) + (card ? 0 : 4),
      y: top + (card ? 21 : 11),
    })
  }
  const reach = 15
  return {
    spots,
    gutters: heads.map(head => at(head.left, origin.left) - reach),
    gaps: new Map([...board.querySelectorAll<HTMLElement>('[data-home]')].map(line =>
      [line.dataset.home!, at(line.getBoundingClientRect().top, origin.top) - 4])),
  }
}
const draw = (points: Point[]) => 'M' + points.map(point => point.join(' ')).join('L')

/** Draws over its parent element, and again whenever another layer opens. */
export function Wires({ links, focus }: { links: Link[]; focus: LayerId }) {
  const svg = useRef<SVGSVGElement>(null)
  const [wires, setWires] = useState<Wire[]>([])
  const key = links.map(link => link.from + link.to).join()
  useLayoutEffect(() => {
    const parent = svg.current!.parentElement!
    const update = () => {
      const board = measure(parent)
      setWires(board ? route(board, links) : [])
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(parent)
    document.fonts.addEventListener('loadingdone', update)
    return () => { observer.disconnect(); document.fonts.removeEventListener('loadingdone', update) }
  }, [key, focus])
  return <svg className="wires" ref={svg} aria-hidden="true">
    {wires.map(({ from, to, points }) => <path key={from + to} className="halo" d={draw(points)}/>)}
    {wires.map(({ from, to, points }) => <path key={from + to} d={draw(points)}/>)}
    {wires.map(({ from, to, points }) => {
      const [x, y] = points[points.length - 1]
      return <rect key={from + to} x={x - 3.5} y={y - 3.5} width="7" height="7"/>
    })}
    {junctions(wires).map(([x, y]) => <circle key={`${x}/${y}`} cx={x} cy={y} r="4"/>)}
  </svg>
}
