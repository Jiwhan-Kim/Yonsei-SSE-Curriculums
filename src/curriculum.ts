import courseData from './data/courses.json' with { type: 'json' }
import offeringData from './data/offerings.json' with { type: 'json' }
import roadmap from './data/roadmap.json' with { type: 'json' }
import connectionData from './data/connections.json' with { type: 'json' }

export interface Course {
  id: string
  code: string | null
  name: string
  category: string | null
  credits: number | null
}

export type Offering = typeof offeringData[number]
export type Placement = typeof roadmap.placements[number]
export interface Card extends Placement { sections: number }
export type Mode = 'roadmap' | 'annual'
export interface Filters { query: string; category: string; type: string }

export const courses: Course[] = courseData
export const courseById = new Map(courses.map(course => [course.id, course]))
export const placements = roadmap.placements
export const categories: Record<string, string> = roadmap.categories
export const connections = connectionData
export const years = [...new Set(offeringData.map(row => row.year))].sort((a, b) => b - a)
export const courseTypes = [...new Set(offeringData.map(row => row.type))]
export const emptyFilters: Filters = { query: '', category: '', type: '' }
export const sources = {
  department: 'https://system.yonsei.ac.kr/sub2_1_c.php',
  diagram: roadmap.source,
  catalog: 'https://underwood1.yonsei.ac.kr/com/lgin/SsoCtr/initExtPageWork.do?link=handbStdntBusns',
}

const historyByCourse = new Map<string, Offering[]>()
for (const row of offeringData) {
  const history = historyByCourse.get(row.courseId) ?? []
  history.push(row)
  historyByCourse.set(row.courseId, history)
}
for (const history of historyByCourse.values()) {
  history.sort((a, b) => b.year - a.year || b.semester - a.semester ||
    a.section.localeCompare(b.section) || a.lab.localeCompare(b.lab))
}
export function historyOf(id: string): readonly Offering[] {
  return historyByCourse.get(id) ?? []
}
export function categoryName(course: Course) {
  return categories[course.category ?? ''] ?? '분야 미지정'
}
const normalize = (value: string) => value.normalize('NFC').replace(/\s+/g, '').toLowerCase()
const slotId = (grade: number, semester: number, id: string) => `Y${grade}S${semester}-${id}`
const bySlot = new Map(placements.map(p => [p.id, p]))
const placedIds = new Set(placements.map(p => p.courseId))
const suggestedLane = new Map(placements.map(p => [p.courseId, p.lane]))

function matches(course: Course, filters: Filters, rows: readonly Offering[]) {
  if (filters.category && filters.category !== (course.category ?? 'unassigned')) return false
  const query = normalize(filters.query)
  const courseMatches = !query || [course.name, course.code ?? ''].some(value => normalize(value).includes(query))
  if (courseMatches && !filters.type) return true
  return rows.some(row => (!filters.type || row.type === filters.type) &&
    (courseMatches || normalize(row.professor).includes(query)))
}

export function selectRoadmap(mode: Mode, year: number, filters: Filters) {
  let cards: Card[]
  let extra: Course[] = []
  const totals = [0, 0]
  if (mode === 'roadmap') {
    const matchesCourse = (id: string) => matches(courseById.get(id)!, filters, historyOf(id))
    cards = placements.filter(p => matchesCourse(p.courseId)).map(p => ({ ...p, sections: 0 }))
    extra = courses.filter(course => !placedIds.has(course.id) && matchesCourse(course.id))
  } else {
    const groups = new Map<string, Offering[]>()
    for (const row of offeringData) {
      if (row.year !== year) continue
      totals[row.semester - 1]++
      const id = slotId(row.grade, row.semester, row.courseId)
      const group = groups.get(id) ?? []
      group.push(row)
      groups.set(id, group)
    }
    cards = []
    for (const [id, rows] of groups) {
      const { courseId, grade, semester } = rows[0]
      if (matches(courseById.get(courseId)!, filters, rows)) {
        cards.push({ id, courseId, grade, semester, sections: rows.length,
          lane: bySlot.get(id)?.lane ?? suggestedLane.get(courseId) ?? 1 })
      }
    }
    cards.sort((a, b) => a.grade - b.grade || a.semester - b.semester ||
      a.lane - b.lane || a.courseId.localeCompare(b.courseId))
    const nextLane = new Map<number, number>()
    cards = cards.map(card => {
      const column = (card.grade - 1) * 2 + card.semester
      const lane = (nextLane.get(column) ?? 0) + 1
      nextLane.set(column, lane)
      return { ...card, lane }
    })
  }
  const visible = new Set(cards.map(p => p.id))
  const edges = connections.filter(edge => visible.has(edge.from) && visible.has(edge.to))
  return { cards, edges, extra, totals }
}

export function relatedCourses(id: string): Course[] {
  const related = new Set<string>()
  for (const edge of connections) {
    const from = bySlot.get(edge.from)!.courseId
    const to = bySlot.get(edge.to)!.courseId
    if (from === id) related.add(to)
    if (to === id) related.add(from)
  }
  return [...related].map(other => courseById.get(other)!)
}
