import { expect, test } from '@playwright/test'
import { mintPinSession } from '../../src/shared/lib/pin-session'
import { normalize } from '../../scripts/places-contract'
import { fixture } from '../places/fixture'

test.skip(process.env.PLACES_E2E !== '1', 'Local synthetic session only')

for (const theme of ['dark', 'light']) {
  test.describe(theme, () => {
    test.use({hasTouch: theme === 'light'})
    test('enriched board, breakpoints, motion and lock', async ({page, baseURL}, info) => {
      await page.emulateMedia({reducedMotion: theme === 'light' ? 'reduce' : 'no-preference'})
      await page.setViewportSize({width: 1440, height: 960})
      const rows = normalize(fixture()).rows
      const suggestions = [0, 5, 6, 10, 4, 12].map(i => ({...rows[i].doc,city:'Đà Lạt',list_name:'Đà Lạt'}))
      await page.context().addCookies([{domain:new URL(baseURL!).hostname, path:'/places', name:'places_pin', httpOnly:true,
        value:mintPinSession('places', process.env.PLACES_ACCESS_PIN!,process.env.PLACES_SESSION_SECRET!)}])
      await page.addInitScript(value => {
        localStorage.setItem('portfolio-theme', value)
        localStorage.setItem('dalat-trip-planner:v1', '{"id":42}')
      }, theme)
      await page.route('**/places/api/suggest', route => route.fulfill({json:{suggestions}}))
      await page.goto('/places')
      const input = page.locator('textarea[data-ready=true]:visible')
      await input.fill('Đà Lạt')
      await input.press('Enter')
      const button = (name:string) => page.getByRole('button',{name,exact:true})
      await button('Plan itinerary').click()
      await expect(page.getByRole('article')).toHaveCount(6)
      await expect(page.getByRole('article').first()).toContainText('55.000 ₫ / món')
      await button('Điểm tiếp theo').click()
      const duration = await page.evaluate(() => document.getAnimations().map(a => a.effect?.getTiming().duration))
      if (theme === 'dark') expect(duration).toContain(280)
      else expect(duration).not.toContain(280)
      await button('Tăng số người').click()
      await expect(page.getByRole('region',{name:'Ngày 1',exact:true})).toContainText('120.000 ₫ + 1 chưa rõ')
      await expect(page.getByRole('region',{name:'Ngày 2',exact:true})).toContainText('120.000 ₫')
      for (const width of [1440,1280,1101,1100,1025,1024,861,860,768,741,740,390,375]) {
        await page.setViewportSize({width,height:900})
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
        if ([1440,390,768].includes(width) && info.project.name === 'functional')
          await page.screenshot({path:'.tmp/places-' + theme + '-' + width + '.png', animations:'disabled'})
      }
      if (theme === 'light') await button('Sửa Bánh Mẫu 0').tap()
      else await button('Sửa Bánh Mẫu 0').click()
      const dialog = page.getByRole('dialog')
      await expect(dialog).toContainText('Đường Ví Dụ')
      await expect(dialog).toContainText('4.5/5')
      await dialog.getByText('Hủy').click()
      await button('Kết quả tìm kiếm').click()
      await button('Lock Saved Places').click()
      await expect(page.getByRole('heading',{name:'Private Access'})).toBeVisible()
      expect((await page.request.get('/places/dalat')).status()).toBe(404)
    })
  })
}
