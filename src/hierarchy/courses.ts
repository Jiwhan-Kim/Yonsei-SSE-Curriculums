import notes from '../data/courseLayers.json' with { type: 'json' }
import { connections, courseById, emptyFilters, historyOf, latestYear, placements, selectRoadmap } from '../curriculum.ts'
import { boundaries, type Boundary, type LayerId } from './layers.ts'

/** base: maths and physics under every layer · all: courses that run through every layer */
export type Home = LayerId | 'base' | 'all'
export interface Term { grade: number; semester: number }
export interface CourseNode {
  id: string
  code: string | null
  name: string
  home: Home
  about: string
  /** Base courses only: the layers they support most directly. */
  near: LayerId[]
  terms: Term[]
  type?: string
  credits: number | null
}
interface Note { layer: string; about: string; near?: string[] }

const cards = selectRoadmap('roadmap', latestYear, emptyFilters).cards

export const nodes: CourseNode[] = Object.entries(notes as Record<string, Note>).map(([id, note]) => {
  const course = courseById.get(id)!
  const placed = cards.filter(card => card.courseId === id)
  const terms = placed.length ? placed : historyOf(id).slice(0, 1)
  return {
    id, code: course.code, name: course.name, credits: course.credits,
    home: note.layer as Home, about: note.about, near: (note.near ?? []) as LayerId[],
    terms: terms.map(({ grade, semester }) => ({ grade, semester })),
    type: historyOf(id)[0]?.type,
  }
}).sort((a, b) => order(a) - order(b))

function order({ terms: [first] }: CourseNode) {
  return first.grade * 2 + first.semester
}

export const nodeById = new Map(nodes.map(node => [node.id, node]))
export const coursesIn = (home: Home) => nodes.filter(node => node.home === home)

const courseAt = new Map(placements.map(slot => [slot.id, slot.courseId]))
/** Diagram and suggested connections between courses. They are not official prerequisites. */
export const links = connections.map(edge => ({ from: courseAt.get(edge.from)!, to: courseAt.get(edge.to)! }))
export const before = (id: string) => links.filter(link => link.to === id).map(link => nodeById.get(link.from)!)
export const after = (id: string) => links.filter(link => link.from === id).map(link => nodeById.get(link.to)!)

/** The page 1 promises that lead to this course, optionally for one upper layer. */
export function promisesOf(id: string, upper?: LayerId): Boundary[] {
  return boundaries.filter(boundary => !upper || boundary.upper === upper)
    .map(boundary => ({ ...boundary, pins: boundary.pins.filter(pin => pin.courses.includes(id)) }))
    .filter(boundary => boundary.pins.length > 0)
}

export const termLabel = ({ grade, semester }: Term) => `${grade}학년 ${semester}학기`
export const termsLabel = (terms: Term[]) =>
  terms.length > 1 ? `${terms[0].grade}학년 ${terms.map(term => term.semester).join('·')}학기` : termLabel(terms[0])
