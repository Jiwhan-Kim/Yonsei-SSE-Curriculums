import { test, expect } from '@playwright/test'

const search = page => page.getByRole('searchbox')
const slot = (page,id) => page.locator(`[data-slot="${id}"]`)
const annual = page => page.getByRole('button',{name:'연도별 개설 현황'}).click()
const shots = async (page, info, label) => {
  if (process.env.PW_SCREENSHOTS) await page.screenshot({ path: info.outputPath(label + '.png') })
}

test('project path, production assets, keyboard interaction, links and focus restoration', async ({ page }, info) => {
  const errors = [], requests = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', response => { if (response.url().includes('/assets/')) requests.push([response.url(),response.status()]) })
  await page.goto('./')
  await expect(page.locator('.course-card')).toHaveCount(52)
  await expect(page.locator('.connections path')).toHaveCount(38)
  await shots(page,info,'desktop')
  const card = slot(page,'Y2S2-SYS3202')
  await card.focus()
  await expect(page.locator('.active-link')).toHaveCount(3)
  await expect(slot(page,'Y2S1-SYS2103')).toHaveClass(/related/)
  await card.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.getByRole('heading',{name:'시스템반도체설계론'})).toBeFocused()
  await page.getByRole('dialog').getByRole('link',{name:'연세대학교 수강편람'}).focus()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  expect(await page.evaluate(() => !!document.activeElement.closest('dialog'))).toBeTruthy()
  await expect(page.locator('.history-table tbody tr')).toHaveCount(4)
  await expect(page.locator('.history-table tbody tr').first()).toContainText('정재용')
  const expander = page.getByRole('button',{name:'2026년 2학기 01-00 분반 상세'})
  await expander.click()
  await expect(page.locator('.expanded-row')).toContainText('공A685/공A428')
  await shots(page,info,'desktop-panel')
  const scroll = await page.locator('.map-scroll').evaluate(el => [el.scrollLeft,el.scrollTop])
  await page.getByRole('dialog').getByRole('button',{name:'컴퓨터구조론',exact:true}).click()
  await expect(page.getByRole('heading',{name:'컴퓨터구조론'})).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(card).toBeFocused()
  expect(await page.locator('.map-scroll').evaluate(el => [el.scrollLeft,el.scrollTop])).toEqual(scroll)
  await page.getByRole('checkbox',{name:'연결선 표시'}).uncheck()
  await expect(page.locator('.connections path')).toHaveCount(0)
  expect(errors).toEqual([])
  expect(requests.length).toBeGreaterThanOrEqual(2)
  expect(requests.every(([url,status]) => url.includes('/Yonsei-SSE-Curriculums/assets/') && status === 200)).toBeTruthy()
})

test('all years, relocated classes and individual sections', async ({ page }) => {
  await page.goto('./')
  await annual(page)
  const year = page.getByRole('combobox',{name:'개설 학년도'})
  await expect(year).toHaveValue('2026')
  const counts = [1,13,29,35,38,42]
  for (let y=2021; y<=2026; y++) {
    await year.selectOption(String(y))
    await expect(page.locator('.course-card')).toHaveCount(counts[y-2021])
    if (y === 2021) await expect(page.locator('.term-summary')).toContainText('2학기 0분반')
    if (y >= 2023) await expect(slot(page,(y <= 2024 ? 'Y3S1' : 'Y2S2') + '-SYS3202')).toBeVisible()
    if (y === 2025) {
      await expect(slot(page,'Y2S2-SYS2102')).toContainText('4분반')
      await expect(page.locator('[data-slot$="-SYS2106"]')).toHaveCount(0)
    }
  }
  await expect(slot(page,'Y2S1-SYS2102')).toContainText('1분반')
  const multi = slot(page,'Y2S2-SYS2102')
  await expect(multi).toContainText('3분반')
  await multi.click()
  await expect(page.getByRole('combobox',{name:'개설 이력 연도'})).toHaveValue('')
  await expect(page.locator('.chosen-year')).toHaveCount(4)
  await page.getByRole('combobox',{name:'개설 이력 연도'}).selectOption('2025')
  await expect(page.locator('.history-table tbody tr')).toHaveCount(4)
  await expect(page.locator('.section-number')).toHaveText(['01-00','02-00','03-00','04-00'])
})

test('search and filters, missing records, separate catalog-only course', async ({ page }) => {
  await page.goto('./')
  await search(page).fill(' sYs 1101 ')
  await page.getByRole('button',{name:/시스템반도체공학개론/}).click()
  await expect(page.locator('.history-table tbody tr')).toHaveCount(4)
  await page.getByRole('button',{name:'과목 상세 닫기'}).click()
  await expect(search(page)).toHaveValue(' sYs 1101 ')
  await search(page).fill('양 준 성')
  await page.getByRole('combobox',{name:'교과 분야'}).selectOption('software')
  await expect(slot(page,'Y2S1-SYS2105')).toBeVisible()
  await annual(page)
  await expect(slot(page,'Y2S1-SYS2105')).toHaveCount(0)
  await page.getByRole('combobox',{name:'개설 학년도'}).selectOption('2024')
  await expect(slot(page,'Y2S1-SYS2105')).toBeVisible()
  await slot(page,'Y2S1-SYS2105').click()
  await expect(page.locator('.history-table tbody tr td:nth-child(3)')).toHaveText(['김대훈','김대훈','양준성','양준성','양준성'])
  await page.goBack()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.getByRole('combobox',{name:'과목종별',exact:true}).selectOption('대교')
  await expect(page.getByText('조건에 맞는 로드맵 과목이 없습니다.')).toBeVisible()
  await page.getByRole('button',{name:'검색·필터 초기화'}).click()
  await expect(page.locator('.course-card')).toHaveCount(35)
  await page.getByRole('button',{name:'교육과정 로드맵'}).click()
  await slot(page,'Y1S1-ref-math-1').press('Space')
  await expect(page.getByRole('dialog')).toContainText('학정번호 미확인')
  await expect(page.getByRole('dialog')).toContainText('개설 기록을 찾을 수 없습니다.')
})

test('shared link refresh, original lab values and missing time and room', async ({ page }) => {
  await page.goto('./#/course/MAT2016')
  await page.reload()
  await page.getByRole('combobox',{name:'개설 이력 연도'}).selectOption('2022')
  await expect(page.locator('.section-number')).toHaveText(['15-01','15-02'])
  await page.getByRole('button',{name:'2022년 1학기 15-01 분반 상세'}).click()
  await expect(page.locator('.expanded-row')).toContainText('온라인')
  await page.keyboard.press('Escape')
  await expect(page).not.toHaveURL(/#\/course/)
  await page.goto('./#/course/SYS4203')
  await expect(page.locator('.time-cell')).toHaveText(Array(6).fill('미기재'))
  await page.getByRole('button',{name:/분반 상세/}).first().click()
  await expect(page.locator('.expanded-row')).toContainText('강의실미기재')
})

test('phone grade navigation, long course titles, panel width and scroll recovery', async ({ page }, info) => {
  await page.setViewportSize({width:390,height:844})
  await page.goto('./')
  const map = page.locator('.map-scroll')
  await shots(page,info,'mobile')
  await expect(page.locator('.course-card')).toHaveCount(7)
  await page.getByRole('button',{name:'4학년',exact:true}).click()
  await expect(page.getByRole('button',{name:'4학년',exact:true})).toHaveAttribute('aria-pressed','true')
  const card = slot(page,'Y4S1-SYS3208')
  await card.click()
  const scroll = await map.evaluate(el => [el.scrollLeft,el.scrollTop])
  await expect(page.getByRole('heading',{name:'시스템반도체소프트웨어설계'})).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCSS('width','390px')
  await shots(page,info,'mobile-panel')
  await page.getByRole('button',{name:'과목 상세 닫기'}).click()
  await expect(card).toBeFocused()
  expect(await map.evaluate(el => [el.scrollLeft,el.scrollTop])).toEqual(scroll)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy()
  expect(await page.locator('.course-card').evaluateAll(cards => cards.every(c => c.scrollHeight <= c.clientHeight + 1 && c.scrollWidth <= c.clientWidth + 1))).toBeTruthy()
  await search(page).fill('SYS3202')
  await expect(page.getByRole('button',{name:'2학년',exact:true})).toHaveAttribute('aria-pressed','true')
  await expect(slot(page,'Y2S2-SYS3202')).toBeVisible()
})

test('connection endpoints follow cards on resize and paths clear intermediate cards', async ({ page }) => {
  await page.goto('./')
  for (const width of [1440,1024,390]) {
    await page.setViewportSize({width,height:900})
    await expect.poll(async () => page.evaluate(() => {
      const root = document.querySelector('.course-grid').getBoundingClientRect()
      const cards = [...document.querySelectorAll('[data-slot]')].map(c => c.getBoundingClientRect())
      const lines = [...document.querySelectorAll('.connections path')]
      return lines.length > 0 && lines.every(path => {
        const length = path.getTotalLength(), start = path.getPointAtLength(0), end = path.getPointAtLength(length)
        const atPort = (r,p,side) => Math.abs(r[side]-root.left-p.x) < 1 && Math.abs((r.top+r.bottom)/2-root.top-p.y) < 1
        if (!cards.some(r => atPort(r,start,'right')) || !cards.some(r => atPort(r,end,'left'))) return false
        for (let distance = 2; distance < length; distance += 4) {
          const point = path.getPointAtLength(distance)
          const x = root.left+point.x, y = root.top+point.y
          if (cards.some(r => x>r.left+1 && x<r.right-1 && y>r.top+1 && y<r.bottom-1)) return false
        }
        return true
      })
    })).toBe(true)
  }
})
