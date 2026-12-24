import { expect, test } from '@playwright/test'

const layer = (page, id) => page.locator(`[data-layer=${id}]`)
const course = (page, id) => page.locator(`[data-course="${id}"]`)
const ids = ['fabrication', 'device', 'analog', 'digital', 'layout', 'microarchitecture', 'architecture', 'os', 'software']

test.use({ reducedMotion: 'reduce' })
test.beforeEach(({ page }) => {
  page.on('pageerror', error => { throw error })
})

test('page 1 opens one layer and shows only the promises of the layer below', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('모든 층을 다 알 필요는 없습니다')
  await expect(layer(page, 'analog')).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('.stack .below')).toHaveCount(2)

  await layer(page, 'os').click()
  await expect(page).toHaveURL(/#\/layers\/os$/)
  await expect(page).toHaveTitle(/^전공 Hierarchy: OS/)
  await expect(page.locator('.stack [aria-expanded=true]')).toHaveCount(1)
  await expect(page.locator('.stack .below')).toHaveCount(1)
  await expect(page.locator('.stack .below').getByRole('listitem')).toHaveCount(4)
  await expect(page.locator('.stack .below')).toContainText('페이지 테이블')
  await expect(page.locator('.stack .deep')).toHaveCount(6)
  for (const deep of await page.locator('.stack .deep').all()) await expect(deep.getByRole('listitem')).toHaveCount(0)

  await page.keyboard.press('ArrowUp')
  await expect(layer(page, 'software')).toBeFocused()
  await expect(layer(page, 'software')).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('ArrowUp')
  await expect(layer(page, 'software')).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(page).toHaveURL(/#\/layers\/os$/)
})

test('both pages keep the layer, and a course leads back to its layer', async ({ page }) => {
  await page.goto('./#/layers/os')
  await page.getByRole('link', { name: 'OS 층을 과목으로 보기' }).click()
  await expect(page).toHaveURL(/#\/courses\/os$/)
  await expect(layer(page, 'os')).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('.tally dd')).toHaveText(['2과목', '2과목', '23과목'])
  await expect(page.locator('.line.below .promise')).toHaveText([/컴퓨터구조론/, /MPU설계실험/])

  await course(page, 'SYS3104').click()
  const dock = page.getByRole('complementary', { name: '고른 과목' })
  await expect(dock.getByRole('heading', { name: '컴퓨터구조론' })).toBeFocused()
  await expect(dock).toContainText('OS에 서면 약속만 가져오면 되는 과목입니다.')
  await expect(dock.getByRole('term')).toHaveText(['레지스터', '특권 모드', '페이지 테이블'])
  await dock.getByRole('link', { name: '전공 Hierarchy에서 Architecture 보기' }).click()
  await expect(page).toHaveURL(/#\/layers\/architecture$/)
  await expect(layer(page, 'architecture')).toHaveAttribute('aria-expanded', 'true')

  await page.locator('.course-links').getByRole('link', { name: '컴퓨터구조론' }).click()
  await expect(page).toHaveURL(/#\/courses\/architecture\/SYS3104$/)
  await expect(dock).toContainText('Architecture에 서면 깊게 듣는 과목입니다.')
  await dock.getByRole('link', { name: '개설 이력' }).click()
  await expect(page).toHaveURL(/\/Yonsei-SSE-Curriculums\/roadmap\/#\/course\/SYS3104$/)
  await expect(page.getByRole('dialog').getByRole('heading', { name: '컴퓨터구조론' })).toBeVisible()
})

test('a course opens and closes with the keyboard, the close button and the back button', async ({ page }) => {
  await page.goto('./#/courses/analog')
  const dock = page.getByRole('complementary', { name: '고른 과목' })
  for (const leave of [() => page.keyboard.press('Escape'), () => dock.getByRole('button', { name: '닫기' }).click(), () => page.goBack()]) {
    await course(page, 'SYS3103').press('Enter')
    await expect(page).toHaveURL(/#\/courses\/analog\/SYS3103$/)
    await expect(dock).toBeVisible()
    await leave()
    await expect(dock).toHaveCount(0)
    await expect(page).toHaveURL(/#\/courses\/analog$/)
  }
  await course(page, 'SYS3103').press('Enter')
  await dock.getByRole('link', { name: '아날로그집적회로설계' }).click()
  await expect(dock.getByRole('heading', { name: '아날로그집적회로설계' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(course(page, 'SYS4101')).toBeFocused()
  await expect(page).toHaveURL(/#\/courses\/analog$/)
})

test('links open directly, and unknown addresses fall back', async ({ page }) => {
  await page.goto('./#/courses/analog/SYS3005')
  await expect(page.getByRole('heading', { name: '반도체소자물리', level: 2 })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page).toHaveURL(/#\/courses\/analog$/)
  await page.goto('./#/courses/nowhere/SYS0000')
  await page.reload()
  await expect(layer(page, 'analog')).toHaveAttribute('aria-expanded', 'true')
  await expect(page.getByRole('complementary')).toHaveCount(0)
})

test('pointing at a course draws only its own wires', async ({ page }) => {
  await page.goto('./#/courses/analog')
  const wires = page.locator('.wires path:not(.halo)')
  await expect(wires.first()).toBeAttached()
  const resting = await wires.count()
  await course(page, 'SYS3104').hover()
  await expect(wires).toHaveCount(4)
  await expect(page.locator('.course.related')).toHaveCount(5)
  await page.getByRole('heading', { level: 1 }).hover()
  await expect(wires).toHaveCount(resting)
})

for (const [width, height] of [[360, 740], [768, 1024], [1200, 800], [1201, 800], [1440, 900]]) {
  test(`every layer fits ${width} px on both pages`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    for (const name of ['layers', 'courses']) for (const id of ids) {
      await page.goto(`./#/${name}/${id}`)
      await expect(layer(page, id)).toHaveAttribute('aria-expanded', 'true')
      const found = await page.evaluate(() => {
        const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), small = [], cut = []
        while (texts.nextNode()) {
          const element = texts.currentNode.parentElement, range = document.createRange()
          if (!texts.currentNode.data.trim() || element.closest('svg, script, .sr') || !element.checkVisibility()) continue
          range.selectNodeContents(texts.currentNode)
          const box = range.getBoundingClientRect(), { fontSize, clipPath } = getComputedStyle(element)
          if (box.width < 2 || clipPath.startsWith('inset')) continue
          if (parseFloat(fontSize) < 13 && element.tagName !== 'SUB') small.push(texts.currentNode.data)
          if (box.left < 0 || box.right > innerWidth) cut.push(texts.currentNode.data)
        }
        return { sideways: document.documentElement.scrollWidth - innerWidth, small, cut }
      })
      expect(found, `${name}/${id}`).toEqual({ sideways: expect.any(Number), small: [], cut: [] })
      expect(found.sideways, `${name}/${id}`).toBeLessThanOrEqual(0)
      expect(await page.locator('.wires path').count() > 0, `${name}/${id}`).toBe(name === 'courses' && width > 1200)
    }
  })
}
