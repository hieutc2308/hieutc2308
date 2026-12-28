import { expect, test } from '@playwright/test'

test('requires the Saved Places PIN before exposing Dalat Trip Planner data', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('places_unlocked', 'true'))
  await page.goto('/places/dalat')
  await expect(page.getByRole('heading', { name: 'Private Access' })).toBeVisible()
  await expect(page.getByLabel('4-digit PIN')).toHaveAttribute('inputmode', 'numeric')
  await expect(page.getByRole('heading', { name: 'Dalat Trip Planner' })).toHaveCount(0)
  await expect(page.getByText('Tiệm nướng lẩu THỜI BÌNH')).toHaveCount(0)
})
