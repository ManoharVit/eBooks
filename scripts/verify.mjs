import { createHash } from 'node:crypto'
import { readFileSync, statSync } from 'node:fs'
import assert from 'node:assert/strict'

const catalog = JSON.parse(readFileSync('src/data/books.json', 'utf8'))
const manifest = JSON.parse(readFileSync('manifest.json', 'utf8'))
const used = new Set()
const ids = new Set()
for (const book of catalog) {
  assert(Number.isInteger(book.id) && !ids.has(book.id), 'Duplicate or invalid book ID')
  ids.add(book.id)
  assert(book.title && book.covers.length && (book.files.length || book.publisher),book.title)
  for (const cover of book.covers) {
    assert(/^[a-z0-9-]+\.(png|jpg|webp)$/.test(cover) && statSync('covers/'+cover).size,cover)
  }
  for (const name of book.files) used.add(name)
}
assert.equal(manifest.length,used.size)
for (const entry of manifest) {
  const {name,bytes,sha256,files} = entry
  assert(used.delete(name) && /^[a-z0-9-]+\.(pdf|zip|epub)$/.test(name),name)
  assert.deepEqual(files,['books/'+name])
  const data = readFileSync(files[0])
  assert.equal(data.length,bytes,name)
  assert.equal(createHash('sha256').update(data).digest('hex'),sha256,name)
}
console.log('Verified',ids.size,'titles and',manifest.length,'files')
