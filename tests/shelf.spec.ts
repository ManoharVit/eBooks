import { test, expect } from '@playwright/test'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import catalog from '../src/data/books.json' with { type: 'json' }
import manifest from '../manifest.json' with { type: 'json' }

test('filters, details, bookmarks and saved preferences survive a reload', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('./#frontend')
  const cards = page.locator('article:visible')
  await expect(cards).toHaveCount(catalog.filter(book => book.step).length)
  await page.locator('#query').fill('Eloquent JavaScript')
  await expect(cards).toHaveCount(1)
  await cards.locator('.tile').click()
  await expect(page.getByRole('dialog')).toContainText('Eloquent JavaScript')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await cards.locator('.mark').click()
  await page.locator('#theme').click()
  await page.locator('#grid').click()
  await page.reload()
  await expect(page.locator('#grid')).toHaveAttribute('aria-pressed','true')
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark')
  await page.locator('#saved').click()
  await expect(cards).toHaveCount(1)
  await expect(cards).toContainText('Eloquent JavaScript')
  await cards.locator('.mark').click()
  await expect(page.locator('.empty')).toBeVisible()
  await page.locator('.empty button').click()
  await expect(cards).toHaveCount(catalog.length)
  await page.locator('#format').selectOption('PDF')
  await expect(cards).toHaveCount(catalog.filter(b => b.files.some(f => f.endsWith('.pdf'))).length)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  expect(errors).toEqual([])
})

test('a real download matches the repository checksum', async ({ page }) => {
  await page.goto('./')
  const file = manifest.find(f => f.name === 'frontend-field-notes.pdf')!
  const link = page.locator('article a[download="'+file.name+'"]')
  const pending = page.waitForEvent('download')
  await link.click()
  const download = await pending
  expect(download.suggestedFilename()).toBe(file.name)
  expect(download.url()).toBe(new URL(file.files[0], page.url()).href)
  expect(createHash('sha256').update(await readFile(await download.path())).digest('hex')).toBe(file.sha256)
})

test('search and bookmarks work directly from disk', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(new URL('../dist/index.html', import.meta.url).href)
  await expect(page.locator('#saved')).toBeVisible()
  await page.locator('#query').fill('Eloquent JavaScript')
  const cards = page.locator('article:visible')
  await expect(cards).toHaveCount(1)
  await cards.locator('.mark').click()
  await expect(page.locator('#saved .count')).toHaveText('1')
  expect(errors).toEqual([])
})

test.describe('static catalog', () => {
  test.use({ javaScriptEnabled: false })
  test('all files stay on the Pages site without client scripts', async ({ page }) => {
    await page.goto('./')
    await expect(page.locator('article')).toHaveCount(catalog.length)
    const urls = await page.locator('article a[download]').evaluateAll(
      nodes => nodes.map(node => (node as HTMLAnchorElement).href))
    expect([...new Set(urls)].sort()).toEqual(manifest.map(f => new URL(f.files[0], page.url()).href).sort())
  })
})
