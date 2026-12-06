import { expect, test } from '@playwright/test'

test('rejects direct Places requests and ignores the old client unlock flag', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('places_unlocked', 'true'))
  await page.goto('/places')
  await expect(page.getByRole('heading', { name: 'Private Access' })).toBeVisible()
  await expect(page.getByLabel('4-digit PIN')).toHaveAttribute('inputmode', 'numeric')
  await expect(page.getByRole('heading', { name: 'Find a Place' })).toHaveCount(0)
  for (const path of ['/api/suggest', '/places/api/suggest']) {
    const reply = await page.request.post(path, { data: { query: 'fixture' } })
    expect(reply.status()).toBe(401)
    expect(reply.headers()['cache-control']).toContain('no-store')
    expect(await reply.json()).toEqual({ error: 'Unlock Saved Places first' })
  }
})
