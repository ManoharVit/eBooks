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
    testing:[0,33,1], frontend:[36,20,38,39,40,37], ml:[2,3,13]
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

test('remove a reading path, filters or search independently', async ({page}) => {
  await page.goto('./#frontend')
  const cards = page.locator('article:visible')
  const topic = page.locator('#topic')
  const query = page.locator('#query')
  const level = page.locator('#level')
  await expect(cards).toHaveCount(6)
  await topic.selectOption('Testing')
  await expect(cards).toHaveCount(0)
  await expect(page.locator('.empty')).toContainText('Frontend')
  await page.locator('.remove-path').click()
  await expect(topic).toHaveValue('Testing')
  await expect(cards).toHaveCount(1)
  await expect(cards).toContainText('Automate the Boring Stuff')

  await topic.selectOption('AI & ML')
  await query.fill('python')
  await expect(cards).toHaveCount(3)
  await level.selectOption('Beginner')
  await expect(cards).toHaveCount(0)
  await page.getByRole('button',{name:'Clear search'}).click()
  await expect(query).toHaveValue('')
  await expect(topic).toHaveValue('AI & ML')
  await expect(level).toHaveValue('Beginner')
  await query.fill('python')
  await page.getByRole('button',{name:'Clear filters'}).click()
  await expect(query).toHaveValue('python')
  await expect(level).toHaveValue('')
  await expect(topic).toHaveValue('')
  await expect(page.locator('.results')).toContainText('8 free · 1 recommended')
})

test('local and hosted paths survive refresh and can be removed', async ({page}) => {
  for (const url of ['./', new URL('../dist/index.html', import.meta.url).href]) {
    await page.goto(url)
    await expect(page.locator('#saved')).toBeVisible()
    await page.locator('[data-goal="ml"]').click()
    await expect(page).toHaveURL(/#ml$/)
    await page.reload()
    await expect(page.locator('.remove-path')).toContainText('Machine learning')
    await expect(page.locator('article:visible')).toHaveCount(3)
    await page.locator('.remove-path').click()
    await page.reload()
    await expect(page.locator('article:visible')).toHaveCount(catalog.filter(b=>b.files.length).length)
    await expect(page.locator('.remove-path')).toHaveCount(0)
  }
})

test('unit testing exercise opens the recommended book and keeps keyboard focus in the dialog', async ({page}) => {
  await page.goto('./#testing')
  await page.locator('.lesson summary').click()
  await expect(page.locator('.lesson pre')).toContainText('assert ships_free(50)')
  const trigger = page.getByRole('button',{name:'Python Testing with pytest',exact:true})
  await trigger.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(dialog.locator('.close')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(dialog.getByRole('link',{name:'Publisher details'})).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Shift+Tab')
  await expect(dialog.getByRole('link',{name:'Sources and licenses'})).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
})
