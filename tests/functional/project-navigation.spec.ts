import { expect, test, type Page } from '@playwright/test'

async function tabToWorkButton(page: Page) {
  const button = page.getByRole('button', { name: 'See My Work' })
  for (let tab = 0; tab < 12; tab++) {
    await page.keyboard.press('Tab')
    if (await button.evaluate(element => element === document.activeElement)) break
  }
  await expect(button).toBeFocused()
  return button
}

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test.describe(`mobile project navigation (${reducedMotion})`, () => {
    test.use({ viewport: { width: 390, height: 844 } })
    test.beforeEach(async ({ page }) => {
      await page.emulateMedia({ reducedMotion })
    })

    test('moves keyboard focus from the hero through the case study and back', async ({ page }) => {
      await page.goto('/')
      await tabToWorkButton(page)
      const projects = page.getByRole('heading', { name: 'Projects', exact: true })
      const card = page.getByRole('link', { name: /HealthTech Embedded Analytics Platform/ })
      await expect(projects).not.toBeInViewport()

      await page.keyboard.press('Enter')
      await expect(projects).toBeInViewport({ ratio: 1 })
      await expect(projects).toBeFocused()
      await expect(projects).toHaveCSS('outline-style', 'solid')
      await expect.poll(() => projects.evaluate(heading => {
        const nav = document.querySelector('nav.rounded-full')
        if (!nav) return false
        const style = getComputedStyle(heading)
        const outline = parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset)
        return heading.getBoundingClientRect().top - outline > nav.getBoundingClientRect().bottom
      })).toBe(true)

      await page.keyboard.press('Tab')
      await expect(card).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(/\/projects\/healthtech-clinic-analytics$/)
      const title = page.getByRole('heading', { level: 1, name: 'HealthTech Embedded Analytics Platform' })
      await expect(title).toBeFocused()
      await expect(title).toBeInViewport({ ratio: 1 })

      await page.keyboard.press('Shift+Tab')
      await expect(page.getByRole('link', { name: 'All Projects' })).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(/\/#projects$/)
      await expect(projects).toBeInViewport({ ratio: 1 })
      await expect(projects).toBeFocused()
      await page.keyboard.press('Tab')
      await expect(card).toBeFocused()
    })

    test('respects the motion preference during scrolling and card reveal', async ({ page }) => {
      await page.goto('/')
      const button = await tabToWorkButton(page)
      const projects = page.getByRole('heading', { name: 'Projects', exact: true })
      await expect(projects).not.toBeInViewport()

      await button.evaluate(cta => {
        const section = document.querySelector('#projects')!
        const card = section.querySelector('a')!
        cta.addEventListener('click', () => {
          const start = performance.now()
          const startY = window.scrollY
          const targetY = section.getBoundingClientRect().top + startY
          let scrolledBetween = false
          let maxVisibleCardOffset = 0
          let sawCard = false

          function sample(time: number) {
            const y = window.scrollY
            scrolledBetween ||= y > startY + 2 && y < targetY - 2
            const { top, bottom, left, right } = card.getBoundingClientRect()
            const visibleTop = Math.max(top, 0)
            const visibleBottom = Math.min(bottom, innerHeight)
            const hit = document.elementFromPoint((left + right) / 2, (visibleTop + visibleBottom) / 2)
            const style = getComputedStyle(card)
            if (visibleBottom > visibleTop && card.contains(hit) && Number(style.opacity) > 0) {
              sawCard = true
              const offset = style.transform === 'none' ? 0 : new DOMMatrix(style.transform).m42
              maxVisibleCardOffset = Math.max(maxVisibleCardOffset, Math.abs(offset))
            }

            if (time - start < 1600) requestAnimationFrame(sample)
            else cta.setAttribute('data-motion-sample', JSON.stringify({ scrolledBetween, maxVisibleCardOffset, sawCard }))
          }

          requestAnimationFrame(sample)
        }, { once: true })
      })

      await page.keyboard.press('Enter')
      await expect(projects).toBeInViewport({ ratio: 1 })
      await expect(button).toHaveAttribute('data-motion-sample', /./)
      const result = JSON.parse((await button.getAttribute('data-motion-sample'))!)
      expect(result.sawCard).toBe(true)
      expect(result.scrolledBetween).toBe(reducedMotion === 'no-preference')
      if (reducedMotion === 'reduce') expect(result.maxVisibleCardOffset).toBe(0)
      else expect(result.maxVisibleCardOffset).toBeGreaterThan(2)
    })
  })
}
