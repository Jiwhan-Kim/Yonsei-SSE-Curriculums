import assert from 'node:assert/strict'
import test from 'node:test'
import { categories, connections, courseById, courses, emptyFilters, historyOf, placements,
  relatedCourses, selectRoadmap, years } from '../src/curriculum.ts'

const annual = (year, filters = {}) => selectRoadmap('annual', year, { ...emptyFilters, ...filters })
const overall = (filters = {}) => selectRoadmap('roadmap', 2026, { ...emptyFilters, ...filters })
const position = (id, year) => annual(year).cards.filter(c => c.courseId === id).map(c => [c.grade, c.semester, c.sections])

test('catalog, placements, references and diagram edges retain distinct keys', () => {
  assert.equal(courses.length, 48)
  assert.equal(courseById.size, 48)
  assert.equal(courses.filter(c => c.code).length, 41)
  assert.equal(Object.keys(categories).length, 6)
  const { cards, extra, edges } = overall()
  assert.equal(cards.length, 52)
  assert.equal(new Set(cards.map(p => p.courseId)).size, 47)
  assert.equal(new Set(cards.map(p => p.id)).size, 52)
  assert.equal(new Set(cards.map(p => [p.grade, p.semester, p.lane].join('/'))).size, 52)
  assert.deepEqual(extra.map(c => c.id), ['SYS1101'])
  assert.equal(edges.length, 38)
  assert.ok(connections.every(e => e.kind === 'diagram' && !e.verifiedPrerequisite))
  for (const p of placements) assert.ok(categories[courseById.get(p.courseId).category])
  for (const c of courses.filter(c => !c.code)) assert.equal(historyOf(c.id).length, 0)
})

test('annual cards reconcile to every individual offering in its recorded grade and term', () => {
  const expected = [[1,0], [8,7], [16,15], [20,18], [22,20], [23,22]]
  const all = courses.flatMap(c => historyOf(c.id))
  assert.equal(all.length, 172)
  assert.equal(new Set(all.map(r => [r.courseId,r.year,r.semester].join('/'))).size, 158)
  assert.equal(new Set(all.map(r => [r.courseId,r.year,r.semester,r.section,r.lab].join('/'))).size, 172)
  for (const year of years) {
    const { cards, totals, edges } = annual(year)
    assert.deepEqual(totals, expected[year - 2021])
    assert.equal(cards.reduce((n,c) => n + c.sections, 0), totals[0] + totals[1])
    for (const card of cards) {
      assert.equal(card.sections, all.filter(r => r.courseId === card.courseId && r.grade === card.grade && r.year === year && r.semester === card.semester).length)
    }
    assert.equal(new Set(cards.map(c => [c.grade,c.semester,c.lane].join('/'))).size, cards.length)
    assert.ok(edges.every(e => cards.some(c => c.id === e.from) && cards.some(c => c.id === e.to)))
  }
})

test('actual moves, missing years and multi-section terms', () => {
  assert.deepEqual([2023,2024,2025,2026].map(y => position('SYS3202',y)), [[[3,1,1]],[[3,1,1]],[[2,2,1]],[[2,2,1]]])
  assert.deepEqual(historyOf('SYS3202').map(r => r.professor), ['정재용','양준성','양준성','양준성'])
  assert.deepEqual(historyOf('SYS2105').map(r => [r.year,r.professor]), [[2026,'김대훈'],[2025,'김대훈'],[2024,'양준성'],[2023,'양준성'],[2022,'양준성']])
  assert.deepEqual(position('SYS2102',2025), [[2,2,4]])
  assert.deepEqual(position('SYS2102',2026), [[2,1,1],[2,2,3]])
  assert.deepEqual(position('SYS2106',2025), [])
  assert.deepEqual(position('SYS2106',2026), [[3,2,1]])
  assert.equal(historyOf('SYS2106')[0].professor, '한건희')
  assert.deepEqual(position('SYS3108',2026), [[3,1,2],[3,2,1]])
  assert.deepEqual([2023,2025,2026].map(y => position('SYS3208',y)), [[[3,2,1]],[[3,1,1]],[[4,1,1]]])
  assert.equal(placements.filter(c => c.courseId === 'SYS4105').length, 2)
  assert.deepEqual(position('SYS4105',2026), [[4,1,1]])
})

test('preserves null schedules, source strings, lab numbers and term ordering', () => {
  const site = historyOf('SYS4203')
  assert.equal(site.length, 6)
  assert.ok(site.every(r => r.room === null && r.time === null))
  const math = historyOf('MAT2016')
  assert.deepEqual(math.filter(r => r.year === 2022).map(r => [r.section,r.lab]), [['15','01'],['15','02']])
  assert.equal(math.find(r => r.year === 2022).time, '월5/수5,6(월6)')
  assert.ok(math.filter(r => r.year === 2023).every(r => r.evaluation === '상대평가'))
  for (const c of courses) {
    const history = historyOf(c.id)
    for (const [i, row] of history.entries()) {
      assert.equal(row.name, c.name)
      assert.match(row.section + row.lab, /^\d{4}$/)
      const previous = history[i - 1]
      if (previous) assert.ok(previous.year > row.year || (previous.year === row.year &&
        (previous.semester > row.semester || (previous.semester === row.semester && previous.section + previous.lab < row.section + row.lab))))
    }
  }
})

test('search combines name/code/professor with category and type in the selected period', () => {
  assert.deepEqual(overall({ query: ' sYs 3202 ' }).cards.map(c => c.courseId), ['SYS3202'])
  assert.deepEqual(overall({ query: '시스템 반도체 공학개론' }).extra.map(c => c.id), ['SYS1101'])
  assert.ok(overall({ query: '양 준 성', category: 'software' }).cards.some(c => c.courseId === 'SYS2105'))
  assert.ok(!annual(2026, { query: '양준성' }).cards.some(c => c.courseId === 'SYS2105'))
  assert.ok(annual(2024, { query: '양준성', category: 'software' }).cards.some(c => c.courseId === 'SYS2105'))
  assert.deepEqual(annual(2026,{ query:'정재용', category:'design-theory', type:'전필' }).cards.filter(c => c.courseId === 'SYS3202').map(c=>c.id), ['Y2S2-SYS3202'])
  assert.deepEqual(annual(2026,{ query:'SYS3202', type:'대교' }).cards, [])
  assert.ok(relatedCourses('SYS3202').some(c => c.id === 'SYS2103'))
  assert.ok(!annual(2024).edges.some(e => e.from.includes('SYS3202') || e.to.includes('SYS3202')))
})
