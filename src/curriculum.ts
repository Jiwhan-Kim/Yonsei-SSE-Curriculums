import courseData from './data/courses.json' with { type: 'json' }
import offeringData from './data/offerings.json' with { type: 'json' }
import roadmap from './data/roadmap.json' with { type: 'json' }
import connectionData from './data/connections.json' with { type: 'json' }

export type Course = typeof courseData[number]
export type Offering = typeof offeringData[number]
export type Placement = typeof roadmap.placements[number]
export type Card = Placement & {
  sections: number
  types: string[]
}
export type Mode = 'roadmap' | 'annual'
export interface Filters { query: string; category: string; type: string; format: string }

export const courses: Course[] = courseData
export const courseById = new Map(courses.map(course => [course.id, course]))
export const placements = roadmap.placements
export const categories: Record<string, string> = roadmap.categories
export const connections = connectionData
export const years = [...new Set(offeringData.map(row => row.year))].sort((a, b) => b - a)
export const latestYear = years[0]
export const courseTypes = [...new Set(offeringData.map(row => row.type))]
export const formats = [...new Set(courses.flatMap(course => course.format ? [course.format] : []))]
export const emptyFilters: Filters = { query: '', category: '', type: '', format: '' }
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
  return [categories[course.category], course.track].filter(Boolean).join(' · ')
}
export function isSysCourse(course: Course) {
  return course.code?.startsWith('SYS') === true
}
const normalize = (value: string) => value.normalize('NFC').replace(/\s+/g, '').toLowerCase()
const slotId = (grade: number, semester: number, id: string) => `Y${grade}S${semester}-${id}`
const bySlot = new Map(placements.map(p => [p.id, p]))
const primarySlots = new Map(placements.filter(p => p.primary).map(p => [p.courseId, p.id]))
const placedIds = new Set(placements.map(p => p.courseId))
const suggestedLane = new Map(placements.map(p => [p.courseId, p.lane]))

// Each band spans its own rows. Only Computer Systems has two subfields.
const bands = Object.keys(categories).flatMap(category => {
  const tracks = category === 'systems' ? ['HW', 'SW'] : [undefined]
  return tracks.map(track => ({ category, track }))
})

export function groupCards(cards: Card[]) {
  return bands.map(band => {
    const members = cards.filter(card => {
      const course = courseById.get(card.courseId)!
      return course.category === band.category && course.track === band.track
    })
    return { ...band, cards: members }
  }).filter(band => band.cards.length > 0)
}

function matches(course: Course, filters: Filters, rows: readonly Offering[]) {
  if (filters.category && filters.category !== course.category) return false
  if (filters.format && filters.format !== course.format) return false
  const query = normalize(filters.query)
  const tagQuery = query.replace(/^#/, '')
  const tagMatches = course.tags?.some(tag => {
    const value = normalize(tag)
    return query.startsWith('#') || tagQuery.length <= 2 ? value === tagQuery : value.includes(tagQuery)
  })
  const courseMatches = !query || tagMatches || [course.name, course.code ?? '', categoryName(course)]
    .some(value => normalize(value).includes(query))
  if (courseMatches && !filters.type) return true
  return rows.some(row => (!filters.type || row.type === filters.type) &&
    (courseMatches || normalize(row.professor).includes(query)))
}

export function selectRoadmap(mode: Mode, year: number, filters: Filters) {
  const basis = mode === 'roadmap' ? latestYear : year
  const cards: Card[] = []
  const totals = [0, 0]
  const groups = new Map<string, Offering[]>()
  const offered = new Set<string>()
  for (const row of offeringData) {
    if (row.year !== basis) continue
    totals[row.semester - 1]++
    offered.add(row.courseId)
    const id = slotId(row.grade, row.semester, row.courseId)
    const group = groups.get(id) ?? []
    group.push(row)
    groups.set(id, group)
  }
  for (const [id, rows] of groups) {
    const { courseId, grade, semester } = rows[0]
    const primary = primarySlots.get(courseId)
    if (mode === 'roadmap' && primary && id !== primary && groups.has(primary)) continue
    const searchRows = mode === 'annual' ? rows : historyOf(courseId)
    if (matches(courseById.get(courseId)!, filters, searchRows)) {
      cards.push({
        id, courseId, grade, semester,
        lane: bySlot.get(id)?.lane ?? suggestedLane.get(courseId) ?? 1,
        sections: rows.length,
        types: [...new Set(rows.map(row => row.type))],
      })
    }
  }
  if (mode === 'roadmap') {
    for (const p of placements) {
      const course = courseById.get(p.courseId)!
      if (offered.has(course.id) || isSysCourse(course)) continue
      if (matches(course, filters, historyOf(course.id))) {
        cards.push({ ...p, sections: 0, types: [] })
      }
    }
  }
  const extra = mode === 'roadmap' ? courses.filter(course =>
    !placedIds.has(course.id) && !offered.has(course.id) && matches(course, filters, historyOf(course.id))) : []

  // Reuse the diagram's row order, expanding a band when courses move into the same term.
  cards.sort((a, b) => a.grade - b.grade || a.semester - b.semester ||
    a.lane - b.lane || a.courseId.localeCompare(b.courseId))
  let offset = 0
  for (const band of groupCards(cards)) {
    const nextLane = new Map<number, number>()
    const lanes = [...new Set(band.cards.map(card => card.lane))].sort((a,b) => a-b)
    for (const card of band.cards) {
      const column = (card.grade - 1) * 2 + card.semester
      const preferred = mode === 'annual' ? 1 : lanes.indexOf(card.lane) + 1
      const lane = Math.max(preferred, (nextLane.get(column) ?? 0) + 1)
      nextLane.set(column, lane)
      card.lane = offset + lane
    }
    offset += Math.max(...nextLane.values())
  }
  const visible = new Set(cards.map(p => p.id))
  const edges = connections.filter(edge => visible.has(edge.from) && visible.has(edge.to))
  return { cards, edges, extra, totals, basis }
}

export function relatedCourses(id: string, kind?: string): Course[] {
  const related = new Set<string>()
  for (const edge of connections) {
    if (kind && edge.kind !== kind) continue
    const from = bySlot.get(edge.from)!.courseId
    const to = bySlot.get(edge.to)!.courseId
    if (from === id) related.add(to)
    if (to === id) related.add(from)
  }
  return [...related].map(other => courseById.get(other)!)
}
