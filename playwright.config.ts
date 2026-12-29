import { defineConfig, devices } from '@playwright/test'

if (process.env.PLACES_E2E === '1') {
  if (process.env.BASE_URL || process.env.VERCEL) throw new Error('Fixtures require an isolated local server')
  process.env.PLACES_ACCESS_PIN = '1738'
  process.env.PLACES_SESSION_SECRET = 'fixture-only-places-session-secret-00000000'
}

const localURL = process.env.BASE_URL ?? 'http://localhost:3000'

export default defineConfig({
  testDir: './tests',
  outputDir: '.tmp/playwright/test-results',
  reporter: process.env.CI
    ? [['list'], ['html', { outputFolder: '.tmp/playwright/report', open: 'never' }]]
    : [['list']],
  use: {
    baseURL: localURL,
    headless: true,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'functional',
      testMatch: '**/functional/**/*.spec.ts',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'functional-firefox',
      testMatch: '**/functional/**/*.spec.ts',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'places-webkit',
      testMatch: '**/functional/places-*.spec.ts',
      workers: process.env.CI && process.platform === 'linux' ? 1 : undefined,
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'visual',
      testMatch: '**/visual/**/*.visual.spec.ts',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  expect: {
    toHaveScreenshot: { maxDiffPixelRatio: 0.02 },
  },
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: process.env.CI ? 'npm run start' : 'npm run dev',
        url: localURL,
        reuseExistingServer: !process.env.CI && !process.env.PLACES_E2E,
      },
})
