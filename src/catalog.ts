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
// IDs stay stable across editions and saved lists. Each guide uses free books only.
export const paths = [
  { id:'testing', label:'Software testing',
    intro:'Make a Python script fail, then check your fix with the same input.',
    steps:[
      [33,'1 · Debug a script'], [0,'2 · Test a function with different inputs'],
      [1,'3 · Compare the fix with the previous commit']
    ] },
  { id:'frontend', label:'Frontend',
    intro:'Build a bookmark button in plain HTML. Then try it in React or Vue.',
    steps:[
      [36,'1 · Start with HTML and CSS'], [20,'2 · Add JavaScript'],
      [38,'3 · Build the bookmark button'], [39,'4 · Choose one framework'],
      [40,'4 · Alternative to React'], [37,'Optional reference']
    ] },
  { id:'ml', label:'Machine learning',
    intro:'Fit a model in a notebook. Which inputs made the biggest difference?',
    steps:[
      [3,'1 · Fit a model'], [2,'2 · Compare samples'], [13,'3 · Explain a prediction']
    ] }
] as const

const remaining = new Map(books.filter(b => b.files.length).map(b => [b.id,b]))
export const recommendations = books.filter(b => !b.files.length)
export const ranks = new Map<number,string>()
const guides = paths.map(({id,label,steps}) => ({
  id, name:label, entries:steps.map(([key,rank]) => {
    const book = remaining.get(key)
    if (!book) throw Error('Missing or duplicate free title in '+id+': '+key)
    remaining.delete(key)
    ranks.set(key,rank)
    return book
  })
}))
export const groups = [
  ...guides,
  { id:'collection', name:'More free books', entries:[...remaining.values()].sort((a,b)=>a.title.localeCompare(b.title,'en')) },
  { id:'buy', name:'Worth buying', entries:recommendations }
]

// Keep each original subject in the book details and full-text search.
export function topicFor(book: Book) {
  if (book.step) return 'Web'
  if (book.priority) return 'Testing'
  switch (book.topic) {
    case 'Programming': case 'Algorithms': return 'Programming'
    case 'Systems': return 'Systems'
    case 'Mathematics': case 'Signal processing': case 'Data science': return 'Data & math'
    default: return 'AI & ML'
  }
}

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
    const edition = book.id===0 || book.id===2
      ? (kind==='PDF' ? ' · 2nd ed.' : ' · 3rd ed.') : ''
    return { name, kind, label: label+volume+edition, size: (size/1e6).toFixed(1)+' MB' }
  })
}
