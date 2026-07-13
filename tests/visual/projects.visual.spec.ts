// tests/visual/projects.visual.spec.ts
import { test, expect } from '../fixtures/base'
import resumeData from '../../src/content/portfolio-content.json'
import type { Page } from '@playwright/test'

const firstSlug = resumeData.projects[0].slug

async function stabilizeVisualChrome(page: Page) {
  await page.addStyleTag({
    content: `
      html, body { scrollbar-width: none; }
      html::-webkit-scrollbar, body::-webkit-scrollbar { display: none; }
    `,
  })
}

test.describe('Project Detail - Visual Snapshots', () => {
  test('project detail page desktop', async ({ page, waitForAnimations }) => {
    await page.goto(`/projects/${firstSlug}`)
    await page.waitForLoadState('networkidle')
    await stabilizeVisualChrome(page)
    await waitForAnimations()
    await expect(page).toHaveScreenshot('project-detail-desktop.png', {
      fullPage: true,
    })
  })

  test('project detail page mobile', async ({ page, waitForAnimations }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto(`/projects/${firstSlug}`)
    await page.waitForLoadState('networkidle')
    await stabilizeVisualChrome(page)
    await waitForAnimations()
    await expect(page).toHaveScreenshot('project-detail-mobile.png', {
      fullPage: true,
    })
  })

  test('TikTok case study desktop', async ({ page, waitForAnimations }) => {
    await page.goto('/projects/tiktok-content-moderation-ml')
    await page.waitForLoadState('networkidle')
    await stabilizeVisualChrome(page)
    await waitForAnimations()
    await expect(page).toHaveScreenshot('tiktok-case-study-desktop.png', {
      fullPage: true,
    })
  })

  test('TikTok case study mobile', async ({ page, waitForAnimations }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto('/projects/tiktok-content-moderation-ml')
    await page.waitForLoadState('networkidle')
    await stabilizeVisualChrome(page)
    await waitForAnimations()
    await expect(page).toHaveScreenshot('tiktok-case-study-mobile.png', {
      fullPage: true,
    })
  })
})
