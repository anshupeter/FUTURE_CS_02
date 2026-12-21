import { test, expect } from '@playwright/test'
import { analyze, rules } from './server/rules'
import { link } from './server/links'
import { report } from './server/report'
import type { Investigation } from './shared'
import { writeFileSync, mkdirSync } from 'node:fs'

test('synthetic offline workbench and PDF', async ({ page }) => {
  mkdirSync('evidence', { recursive: true })
  const item: Investigation = {
    ...analyze(
      {
        sender: 'example.org',
        reply: 'example.com',
        name: '',
        routes: 0,
        auth: { spf: 'fail' },
        trusted: false,
        body: 'Dear customer, please send your OTP immediately. <script>example</script>',
        links: [link('http://example.org/?secret=neverstore', 'https://example.com')!],
        files: [],
        subject: '[Synthetic] Payment confirmation required',
        missing: ['Unverified authentication'],
      },
      {},
    ),
    id: '00000000-0000-4000-8000-000000000001',
    createdAt: new Date().toISOString(),
    source: 'paste',
    reviews: [],
    latestReview: null,
  }
  let created = false,
    failed = false
  const outside: string[] = [],
    errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/*', async (route) => {
    const req = route.request(),
      url = new URL(req.url())
    if (url.origin !== 'http://127.0.0.1:4173') {
      outside.push(url.origin)
      return route.abort()
    }
    const path = url.pathname
    if (!path.startsWith('/api/')) return route.continue()
    if (path.endsWith('/dashboard'))
      return route.fulfill({ json: { Pending: created ? 1 : 0, Safe: 0, Phishing: 0, Suspicious: 0 } })
    if (path.endsWith('/rules')) return route.fulfill({ json: { rules, version: '1.0' } })
    if (path.endsWith('/investigations')) {
      if (req.method() === 'POST') {
        if (!failed) {
          failed = true
          return route.fulfill({ status: 400, json: { error: { message: 'Invalid synthetic source' } } })
        }
        created = true
        return route.fulfill({ status: 201, json: item })
      }
      return route.fulfill({
        json: {
          items: created && item.subject.includes(url.searchParams.get('q') || '') ? [item] : [],
          more: false,
        },
      })
    }
    if (path.endsWith('/reviews')) {
      item.latestReview = { ...req.postDataJSON(), createdAt: new Date().toISOString() }
      item.reviews.push(item.latestReview!)
    }
    if (path.endsWith('/report.pdf')) {
      const body = await report(item)
      expect(body.toString('ascii', 0, 4)).toBe('%PDF')
      expect(body.toString('latin1').match(/\/Type \/Page\b/g)!.length).toBeGreaterThan(1)
      expect(JSON.stringify(item)).not.toContain('neverstore')
      writeFileSync('evidence/synthetic.pdf', body)
      return route.fulfill({ contentType: 'application/pdf', body })
    }
    return route.fulfill({ json: item })
  })
  await page.goto('/')
  await expect(page.getByText('No investigations yet')).toBeVisible()
  await page.keyboard.press('Control+k')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.locator('header .primary').click()
  await page.getByText('Paste source').click()
  await page.locator('textarea').fill('Synthetic message')
  await page.getByRole('checkbox').check()
  await page.getByText('Analyze email').click()
  await expect(page.getByRole('alert')).toBeVisible()
  await page.getByText('Analyze email').click()
  await page.getByText('PH-008').click()
  await expect(page.locator('details[open]')).toBeVisible()
  await page.getByLabel('Search cases').fill('other')
  await expect(page.getByText(/No cases here/)).toBeVisible()
  await page.getByLabel('Search cases').fill('')
  await page.getByText('URLs', { exact: true }).click()
  await expect(page.locator('table a,main script,main img')).toHaveCount(0)
  await page.getByText('findings', { exact: true }).click()
  await page.getByText('PH-008').click()
  for (const theme of ['Light', 'Dark']) {
    await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme)
    for (const width of [320, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 950 })
      await expect(page.locator('main h1')).toBeVisible()
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        String(width),
      ).toBeLessThanOrEqual(width)
      expect(await page.locator('.inspector').isVisible()).toBe(width >= 1200)
      expect(await page.locator('aside').first().isVisible()).toBe(width >= 768)
      await page.screenshot({ path: 'evidence/' + theme + width + '.png', fullPage: true })
    }
  }
  await page.getByLabel('Decision').selectOption('Phishing')
  await page
    .getByLabel('Rationale')
    .fill('Synthetic training case. Request for a code and misleading destination.')
  await page.getByRole('link', { name: 'review', exact: true }).click()
  await expect(page.getByLabel('Rationale')).toHaveValue(/Synthetic training/)
  await page.getByText('Save review').click()
  await page.getByText(/Preview report/).click()
  const download = page.waitForEvent('download')
  await page.getByText('Export PDF').click()
  expect((await download).suggestedFilename()).toContain('.pdf')
  await page.getByRole('link', { name: 'Awareness' }).click()
  await page.getByText('Call a known contact').click()
  await expect(page.getByText(/Correct\./)).toBeVisible()
  await page.getByRole('link', { name: 'Overview' }).click()
  await expect(page.getByText('Recent investigations')).toBeVisible()
  await page.getByRole('link', { name: 'New investigation' }).click()
  await page
    .locator('input[type=file]')
    .setInputFiles({
      name: 'sample.eml',
      mimeType: 'message/rfc822',
      buffer: Buffer.from('Subject: synthetic'),
    })
  await page.getByRole('checkbox').check()
  await page.getByText('Analyze email').click()
  await expect(page.getByRole('heading', { name: item.subject })).toBeVisible()
  await page.setViewportSize({ width: 320, height: 640 })
  for (const name of ['Rules', 'History', 'Settings', 'Reports', 'Awareness']) {
    await page.getByRole('link', { name, exact: true }).click()
    await expect(page.locator('main h1')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth), name).toBeLessThanOrEqual(
      320,
    )
  }
  expect(outside).toEqual([])
  expect(errors).toEqual([])
})
