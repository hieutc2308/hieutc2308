import { expect, test } from '@playwright/test'

const fixture = {
  id: 'design-review', name: 'Design Review', kind: 'skill', section: 'ai-daily',
  description: 'Review UI decisions against a design brief.', evidence: 'documented', disposition: 'try',
  canonicalUrl: 'https://example.com/review', sourceUrls: ['https://example.com/review'],
  aliases: [], tasks: ['rà giao diện'], stacks: ['React'],
  useWhen: 'Check a design before handing it off.', avoidWhen: 'Skip it for a small copy edit.',
  alternatives: ['Use the existing design system checklist.'],
}

const reference = {
  ...fixture, id: 'motion-reference', name: 'Motion Reference', kind: 'motion', section: 'frontend',
  description: 'Examples of subtle interface motion.', previewUrl: 'https://example.com/preview',
}

test.beforeEach(async ({ page }) => {
  await page.route('**/api/toolbox/items*', async route => {
    const url = new URL(route.request().url())
    const items = [fixture, reference].filter(item =>
      (!url.searchParams.has('section') || url.searchParams.get('section') === item.section) &&
      (!url.searchParams.has('query') || item.tasks.includes(url.searchParams.get('query')!)))
    await route.fulfill({ json: { version: 'preview', items, access: 'public' } })
  })
  await page.route('**/api/toolbox/items/*', async route => {
    const item = [fixture, reference].find(item => route.request().url().endsWith(`/${item.id}`))
    await route.fulfill(item ? { json: { version: 'preview', item } } : { status: 404, json: {} })
  })
})

test('searches in Vietnamese and restores filter and focus after dialog close', async ({ page }) => {
  await page.goto('/toolbox')
  await page.getByRole('button', { name: 'AI Daily', exact: true }).click()
  const search = page.getByRole('searchbox', { name: 'Search Toolbox' })
  await search.fill('rà giao diện')
  const item = page.getByRole('button', { name: 'View Design Review' })
  await item.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('Check a design before handing it off.')
  await expect(dialog.getByRole('heading').nth(1)).toHaveText('When to use')
  await expect(page).toHaveURL(/item=design-review/)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(item).toBeFocused()
  await expect(search).toHaveValue('rà giao diện')
})

test('opens a direct mobile motion preview and keeps close on the Toolbox page', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => localStorage.setItem('portfolio-theme', 'light'))
  await page.goto('/toolbox?item=motion-reference')
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('heading').nth(1)).toHaveText('Preview')
  await expect(dialog.getByRole('link', { name: 'Open preview' })).toHaveAttribute('href', reference.previewUrl)
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  await dialog.getByRole('button', { name: 'Close details' }).click()
  await expect(dialog).toHaveCount(0)
  await expect(page).toHaveURL(/\/toolbox$/)
  const nav = page.getByRole('navigation').filter({ has: page.getByRole('link', { name: 'Toolbox' }) })
  const themeToggle = page.getByRole('button', { name: 'Light mode' })
  await expect.poll(async () => {
    const bounds = await nav.boundingBox()
    const themeBounds = await themeToggle.boundingBox()
    return Boolean(bounds && themeBounds && bounds.x >= 0 && themeBounds.x + themeBounds.width <= 320)
  }, { message: 'Keep the full navigation and theme toggle inside a 320px viewport' }).toBe(true)
})

test('shows an unavailable message for a direct link outside the visible catalog', async ({ page }) => {
  await page.goto('/toolbox?item=unavailable-entry')
  await expect(page.getByRole('dialog')).toContainText('This entry isn’t available in the current catalog.')
})

test('keeps the selected browse section when closing details with browser Back', async ({ page }) => {
  await page.goto('/toolbox')
  const frontend = page.getByRole('button', { name: 'Frontend Library', exact: true })
  await frontend.click()
  const item = page.getByRole('button', { name: 'View Motion Reference' })
  await item.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page).toHaveURL(/\?section=frontend$/)
  await expect(frontend).toHaveAttribute('aria-pressed', 'true')
  await expect(item).toBeFocused()
  await page.goForward()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(item).toBeFocused()
})

test('sends the PIN to the server and removes the shared result on lock', async ({ page }) => {
  let unlocked = false
  await page.route('**/api/toolbox/items*', route => route.fulfill({
    json: { version: 'preview', items: unlocked ? [fixture, reference] : [fixture], access: unlocked ? 'shareable' : 'public' },
  }))
  await page.route('**/api/toolbox/unlock', route => {
    if (route.request().postDataJSON().pin !== '0123') return route.fulfill({ status: 401 })
    unlocked = true
    return route.fulfill({ status: 204 })
  })
  await page.route('**/api/toolbox/logout', route => {
    unlocked = false
    return route.fulfill({ status: 204 })
  })
  await page.goto('/toolbox')
  const shared = page.getByRole('button', { name: 'View Motion Reference' })
  await expect(page.getByRole('button', { name: 'View Design Review' })).toBeVisible()
  await expect(shared).toHaveCount(0)
  await page.getByRole('button', { name: 'Unlock catalog' }).click()
  const pin = page.getByLabel('4-digit PIN')
  await pin.fill('4567')
  await page.getByRole('button', { name: 'Unlock', exact: true }).click()
  await expect(page.getByRole('main').getByRole('alert')).toHaveText('That PIN is not valid.')
  await pin.fill('0123')
  await page.getByRole('button', { name: 'Unlock', exact: true }).click()
  await expect(shared).toBeVisible()
  await page.getByRole('button', { name: 'Lock catalog' }).click()
  await expect(page.getByRole('button', { name: 'View Design Review' })).toBeVisible()
  await expect(shared).toHaveCount(0)
})

test('uses the Projects card treatment and respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const project = page.locator('#projects a').first()
  const radius = await project.evaluate(card => getComputedStyle(card).borderRadius)

  await page.goto('/toolbox')
  const card = page.getByRole('button', { name: 'View Design Review' })
  await expect(card).toHaveCSS('border-radius', radius)
  // Tailwind's hover styles apply only when the primary pointer supports hover.
  // Headless Firefox on Linux currently reports hover: none.
  const supportsHover = await page.evaluate(() => matchMedia('(hover: hover)').matches)
  await card.hover()
  await expect(card).toHaveCSS('translate', supportsHover ? '0px -2px' : 'none')

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(card).toHaveCSS('translate', 'none')
  await card.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
})

test('requests a sign-in link without losing the OAuth consent request', async ({ page }) => {
  await page.route('**/api/toolbox/auth', route => {
    expect(route.request().postDataJSON()).toMatchObject({
      action: 'send-link', email: 'reader@example.test', id: 'test-authorization',
    })
    return route.fulfill({ json: { ok: true } })
  })
  await page.goto('/toolbox/connect?authorization_id=test-authorization')
  await page.getByLabel('Invited email').fill('reader@example.test')
  await page.getByRole('button', { name: 'Send sign-in link' }).click({ timeout: 2000 })
  await expect(page.getByText(/open the sign-in link in this browser/i)).toBeVisible()
})
