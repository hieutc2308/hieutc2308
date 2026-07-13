// tests/functional/projects.spec.ts
import { test, expect } from '@playwright/test'
import resumeData from '../../src/content/portfolio-content.json'

const firstSlug = resumeData.projects[0].slug // "healthtech-clinic-analytics"
const firstName = resumeData.projects[0].name
const firstTech = resumeData.projects[0].tech[0] // "Power BI"

test.describe('Project Detail Page', () => {
  test('known slug loads without error', async ({ page }) => {
    const response = await page.goto(`/projects/${firstSlug}`)
    expect(response?.status()).toBeLessThan(400)
  })

  test('project title is visible on detail page', async ({ page }) => {
    await page.goto(`/projects/${firstSlug}`)
    await expect(
      page.locator(`text=${firstName}`).first()
    ).toBeVisible()
  })

  test('tech tags are visible', async ({ page }) => {
    await page.goto(`/projects/${firstSlug}`)
    await expect(page.locator(`text=${firstTech}`).first()).toBeVisible()
  })

  test('back navigation returns to home', async ({ page }) => {
    await page.goto(`/projects/${firstSlug}`)
    const backLink = page.locator('a[href="/"], a[href="/#projects"]').first()
    await expect(backLink).toBeVisible()
    await backLink.click()
    await expect(page).toHaveURL(/\/$|\/#projects/)
  })

  test('unknown slug does not throw a JS error', async ({ page }) => {
    const errors: Error[] = []
    page.on('pageerror', err => errors.push(err))
    await page.goto('/projects/does-not-exist')
    await page.waitForLoadState('networkidle')
    expect(errors).toHaveLength(0)
  })

  test('TikTok case study discloses its coursework scope and renders verified holdout evidence', async ({ page }) => {
    await page.goto('/projects/tiktok-content-moderation-ml')

    await expect(page.getByText('Capstone simulation').first()).toBeVisible()
    await expect(page.getByText(/synthetic TikTok dataset/).first()).toBeVisible()
    await expect(page.getByText('1,926')).toBeVisible()
    await expect(page.getByText('1,886')).toBeVisible()
    await expect(page.getByText('EDA evidence')).toBeVisible()
    await expect(page.getByText('7 fields')).toBeVisible()
    await expect(page.getByText(/Limitations & next steps/)).toBeVisible()
    await expect(page.getByText('content/projects/tiktok-content-moderation-ml')).toHaveCount(0)
    await expect(page.getByRole('link', { name: 'View implementation on GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/hieutc2308/portfolio-projects/tree/main/tiktok-content-moderation-ml'
    )
  })
})
