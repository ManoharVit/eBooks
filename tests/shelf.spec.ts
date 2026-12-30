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
  await expect(cards).toHaveCount(catalog.filter(book => book.files.length).length)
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

test('free reading paths, publisher links and saved books stay separate', async ({page}) => {
  await page.goto('./')
  await expect(page.locator('#saved')).toBeVisible()
  const cards = page.locator('article:visible')
  const ids = () => cards.evaluateAll(nodes=>nodes.map(n=>Number(n.getAttribute('data-key'))))
  await expect(cards).toHaveCount(catalog.filter(b=>b.files.length).length)
  await expect(page.locator('#topic option')).toHaveCount(7)
  for (const [path,expected] of Object.entries({
    testing:[33,0,1], frontend:[36,20,38,39,40,37], ml:[3,2,13]
  })) {
    await page.locator('[data-goal="'+path+'"]').click()
    await expect.poll(ids).toEqual(expected)
    await expect(cards.first().locator('.rank')).toBeVisible()
  }
  await page.locator('[data-path="buy"]').click()
  const paid = catalog.filter(b=>!b.files.length)
  await expect(cards).toHaveCount(paid.length)
  await expect(cards.locator('[download]')).toHaveCount(0)
  for (const book of paid) {
    const card = page.locator('#b'+book.id)
    await expect(card.locator('.publisher')).toHaveAttribute('href',book.publisher!)
    await card.locator('.tile').click()
    await expect(page.locator('dialog')).toContainText(book.isbn!)
    await page.locator('.close').click()
  }
  await cards.first().locator('.mark').click()
  await page.locator('[data-path=""]').click()
  await page.locator('#b33 .mark').click()
  await page.locator('#saved').click()
  await expect.poll(ids).toEqual([33,paid[0].id])
  await page.goto('./#essential')
  await expect.poll(ids).toEqual([33,31,32,34,35])
})

test('edition labels and default search include the original catalog', async ({page}) => {
  await page.goto('./')
  await expect(page.locator('#saved')).toBeVisible()
  await page.locator('#query').fill('pytest')
  await expect(page.locator('#b31')).toBeVisible()
  await page.locator('#query').clear()
  for (const id of [0,2]) {
    const card = page.locator('#b'+id)
    await expect(card.locator('.direct')).toContainText('2nd ed.')
    await card.locator('.tile').click()
    await expect(page.locator('dialog [data-kind="Notebooks"]')).toContainText('3rd ed.')
    await page.keyboard.press('Escape')
  }
  await page.locator('#format').selectOption('Notebooks')
  await expect(page.locator('#b0 .direct')).toContainText('3rd ed.')
  await page.locator('#format').selectOption('Reference')
  await expect(page.locator('article:visible')).toHaveCount(4)
  await page.locator('#format').selectOption('PDF')
  await expect(page.locator('#b0 .direct')).toContainText('2nd ed.')
})
