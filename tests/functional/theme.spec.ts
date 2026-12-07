import { expect, test } from '@playwright/test'

const sizes = [
  { name: 'desktop', viewport: { width: 1440, height: 960 } },
  { name: 'mobile', viewport: { width: 390, height: 844 } },
]

test('renders a saved light theme without a hydration error with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => localStorage.setItem('portfolio-theme', 'light'))
  const errors: Error[] = []
  page.on('pageerror', error => errors.push(error))

  await page.goto('/')

  await expect(page.getByRole('button', { name: 'Light mode' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(246, 247, 249)')
  expect(errors).toEqual([])
})

test('shows the correct background before application JavaScript loads', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('portfolio-theme', 'light'))
  await page.route(/\/_next\/static\/.*\.js(?:\?|$)/, route => route.abort())

  await page.goto('/')
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(246, 247, 249)')

  await page.goto('/places')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(246, 247, 249)')
})

for (const { name, viewport } of sizes) {
  test.describe(name, () => {
    test.use({ viewport })

    test('keeps dark as the default and remembers light across reload and case studies', async ({ page }) => {
      await page.goto('/')

      const toggle = page.getByRole('button', { name: 'Light mode' })
      await expect(toggle).toHaveAttribute('aria-pressed', 'false')
      await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(9, 9, 11)')
      await toggle.focus()
      await page.keyboard.press('Space')
      await expect(toggle).toHaveAttribute('aria-pressed', 'true')
      await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(246, 247, 249)')

      await page.reload()
      await expect(toggle).toHaveAttribute('aria-pressed', 'true')
      await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(246, 247, 249)')

      const about = page.locator('#about')
      await expect(about.getByRole('heading')).toContainText('Data professional')
      await expect(about.getByTestId('about-metric-card')).toHaveCount(4)
      await expect(about.getByTestId('about-metric-card').first()).toHaveCSS('background-color', 'rgb(234, 242, 255)')

      await page.getByRole('link', { name: 'Download CV', exact: true }).first().scrollIntoViewIfNeeded()
      await expect(page.getByRole('link', { name: 'Download CV', exact: true }).first()).toHaveAttribute('href', '/cv/tran-chi-hieu-cv.pdf')
      await page.locator('#projects a[href="/projects/healthtech-clinic-analytics"]').first().click()
      await expect(page).toHaveURL(/\/projects\/healthtech-clinic-analytics$/)
      await expect(page.getByRole('heading', { name: 'HealthTech Embedded Analytics Platform', exact: true })).toBeVisible()
      await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(246, 247, 249)')
      await toggle.click()
      await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(9, 9, 11)')
      await page.reload()
      await expect(toggle).toHaveAttribute('aria-pressed', 'false')
    })

    test('uses the shared theme on the locked Places page and keeps it across routes', async ({ page }) => {
      await page.goto('/places')
      const toggle = page.getByRole('button', { name: 'Light mode' })
      const gate = page.getByRole('heading', { name: 'Private Access' })
      await expect(gate).toBeVisible()
      await expect(page.getByLabel('4-digit PIN')).toHaveCount(1)
      await expect(toggle).toHaveAttribute('aria-pressed', 'false')
      await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(9, 9, 11)')

      await toggle.click()
      await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(246, 247, 249)')
      await expect(gate).toBeVisible()
      await page.reload()
      await expect(toggle).toHaveAttribute('aria-pressed', 'true')

      await page.getByRole('link', { name: 'Toolbox', exact: true }).click()
      await expect(page.getByRole('heading', { name: 'Capy Toolbox' })).toBeVisible()
      await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(246, 247, 249)')
      await page.getByRole('link', { name: 'Portfolio', exact: true }).click()
      await expect(toggle).toHaveAttribute('aria-pressed', 'true')
    })
  })
}
