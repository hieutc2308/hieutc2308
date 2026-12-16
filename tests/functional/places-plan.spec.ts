import { expect, test } from '@playwright/test'
import { mintPinSession } from '../../src/shared/lib/pin-session'

test.skip(process.env.PLACES_E2E !== '1', 'Requires an isolated local server with fixture-only Places settings')

for (const width of [1280, 375]) {
  test('plan, move and revisit a day at ' + width, async ({ page, baseURL }) => {
    const url = new URL(baseURL!)
    expect(['127.0.0.1', 'localhost']).toContain(url.hostname)
    await page.setViewportSize({ width, height: 800 })
    await page.context().addCookies([{
      url: url.origin, name: 'places_pin', httpOnly: true,
      value: mintPinSession('places', process.env.PLACES_ACCESS_PIN!, process.env.PLACES_SESSION_SECRET!),
    }])
    const suggestions = Array.from({ length: 9 }, (_, i) => ({
      name: 'Stop ' + i, note: 'Test notes', list_name: 'Fixture', google_maps_url: 'https://example.org/' + i,
    }))
    await page.route('**/places/api/suggest', route => route.fulfill({ json: { suggestions } }))
    await page.goto('/places')
    const input = page.getByRole('textbox')
    const button = (name: string) => page.getByRole('button', { name, exact: true })
    await input.fill('fixture')
    await input.press('Enter')
    await button('Plan itinerary').click({ timeout: 6000 })
    await expect(page.getByText('No stops yet').first()).toBeVisible()
    await button('Edit Stop 0').click()
    const dialog = page.getByRole('dialog')
    await dialog.getByLabel('VND per person').fill('75000')
    await dialog.getByLabel('Time').fill('10:30')
    await dialog.getByLabel('Column').selectOption('0')
    await button('Save').click()
    const day1 = page.getByRole('region', { name: 'Day 1', exact: true })
    const day2 = page.getByRole('region', { name: 'Day 2', exact: true })
    await expect(day1).toContainText('75,000')
    if (width === 1280) {
      await day1.getByRole('article').dragTo(day2)
    } else {
      await button('Edit Stop 0').click()
      await dialog.getByLabel('Column').selectOption('1')
      await button('Save').click()
    }
    await expect(day1).toContainText('No stops yet')
    await expect(day2).toContainText('75,000')
    await button('Edit Stop 1').click()
    await dialog.getByLabel('Column').selectOption('1')
    await button('Save').click()
    await expect(day2).toContainText('75,000 ₫ + 1 unpriced')
    const draft = 'draft\nline 2\nline 3\nline 4\nline 5\nline 6'
    const dock = page.getByRole('region', { name: 'Trip chat' })
    await page.evaluate(() => window.scrollTo({ top: 350, behavior: 'instant' }))
    const middle = await page.evaluate(() => scrollY)
    const height = (await dock.boundingBox())!.height
    await input.fill(draft)
    await expect.poll(async () => (await dock.boundingBox())!.height).toBeGreaterThan(height)
    expect(await page.evaluate(() => scrollY)).toBe(middle)
    expect(await dock.evaluate(el => {
      const r = el.getBoundingClientRect()
      return !el.contains(document.elementFromPoint(r.left - 5, r.top + 25))
    })).toBe(true)
    await input.dispatchEvent('keydown', { key: 'Enter', isComposing: true })
    await expect(input).toHaveValue(draft)
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }))
    const last = button('Edit Stop 8')
    await expect.poll(async () => (await dock.boundingBox())!.y - (await last.boundingBox())!.y).toBeGreaterThan(44)
    const rect = (await dock.boundingBox())!
    expect(Math.abs(rect.x + rect.width / 2 - width / 2)).toBeLessThan(1)
    expect(rect.y + rect.height).toBeCloseTo(786, 0)
    await last.click()
    await expect(dialog).toBeInViewport({ ratio: 1 })
    await page.keyboard.press('Escape')
    const open = day2.getByRole('button', { name: 'View route & times' })
    await open.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    const y = await page.evaluate(() => scrollY)
    await open.click()
    await expect(button('Route stop 1: Stop 0')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Day 2' })).toBeVisible()
    await expect(page.getByText('10:30').first()).toBeVisible()
    await expect(page.getByText(/75,000/).first()).toBeVisible()
    await button('Route stop 2: Stop 1').click()
    const first = page.getByRole('button', { name: /10:30.*Stop 0/ })
    const second = page.getByRole('button', { name: /Time unset.*Stop 1/ })
    await expect(second).toHaveAttribute('aria-pressed', 'true')
    await first.click()
    await expect(button('Route stop 1: Stop 0')).toHaveAttribute('aria-pressed', 'true')
    await button('Day 1').click()
    await expect(page.getByText('No stops yet').filter({ visible: true })).toBeVisible()
    await button('Back to board').click()
    await expect(open).toBeFocused()
    await expect(input).toHaveValue(draft)
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(y)
    await expect(day2).toContainText('Stop 0')
    await page.route('**/places/api/suggest', route => route.fulfill({ json: { suggestions: [
      { ...suggestions[0], name: 'New place', google_maps_url: 'https://example.org/new' },
      suggestions[0],
    ] } }))
    await input.press('Enter')
    await button('Accept').click()
    await expect(button('Edit New place')).toHaveCount(1)
    await expect(button('Edit Stop 0')).toHaveCount(1)
    await expect(day2).toContainText('75,000 ₫ + 1 unpriced')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  })
}
