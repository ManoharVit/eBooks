import titles from './data/books.json'
import manifest from '../manifest.json'
export interface Book {
  id: number
  title: string
  topic: string
  description: string
  level: string
  covers: string[]
  files: string[]
  isbn?: string
  publisher?: string
  edition?: string
  keywords?: string
  priority?: number
  step?: number
  author?: string
}

export const books: Book[] = titles
export const groups = [
  { id: 'essential', name: 'Testing & automation essentials', short: 'Testing', entries: books.filter(b => b.priority) },
  { id: 'frontend', name: 'Frontend reading path', short: 'Frontend', entries: books.filter(b => b.step) },
  { id: 'collection', name: 'More free books', short: 'More books', entries: books.filter(b => !b.priority && !b.step) }
]
const sizes = new Map(manifest.map(f => [f.name, f.bytes]))
export function format(name: string) {
  if (name.endsWith('.pdf')) return 'PDF'
  if (name.endsWith('.epub')) return 'EPUB'
  return name.includes('python-data-science') || name.startsWith('think-') ? 'Notebooks' : 'HTML'
}
export function downloads(book: Book) {
  return book.files.map(name => {
    const kind = format(name)
    const size = sizes.get(name)
    if (!size || !/^[a-z0-9.-]+$/.test(name)) throw Error('Missing or invalid file ' + name)
    const same = book.files.filter(file => format(file) === kind)
    const volume = same.length > 1 ? ' vol. ' + (same.indexOf(name)+1) : ''
    const label = ({Notebooks:'notebooks (ZIP)', HTML:'HTML (ZIP)', PDF:'PDF', EPUB:'EPUB'})[kind]
    return { name, kind, label: label+volume, size: (size/1e6).toFixed(1)+' MB' }
  })
}
