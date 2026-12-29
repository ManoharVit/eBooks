const one = <T extends HTMLElement = HTMLElement>(selector: string, parent: ParentNode = document) =>
  parent.querySelector<T>(selector)!
const all = <T extends HTMLElement = HTMLElement>(selector: string, parent: ParentNode = document) =>
  Array.from(parent.querySelectorAll<T>(selector))
const shelf = one('#shelf')
const modal = one<HTMLDialogElement>('dialog')
const query = one<HTMLInputElement>('#query')
const topic = one<HTMLSelectElement>('#topic')
const level = one<HTMLSelectElement>('#level')
const format = one<HTMLSelectElement>('#format')
const paths = all<HTMLAnchorElement>('[data-path]')
const headings = all('h2',shelf)
const normalize = (s:string) => s.normalize('NFD').toLowerCase()
  .replace(/[\u0300-\u036f’'.]/g, '')
function read(key:string, fallback = '') {
  try { return localStorage.getItem('ebooks.'+key) || fallback }
  catch { return fallback }
}
function store(key:string, value:string) {
  try { localStorage.setItem('ebooks.'+key,value) }
  catch { /* Private browsing can disable storage. Keep in-memory changes. */ }
}

const entries = all('article',shelf).map(node => {
  const data = node.dataset
  const template = one<HTMLTemplateElement>('template',node)
  const links = all<HTMLAnchorElement>('a[download]',template.content)
  return {node, data, template, links, id:data.key!, search:normalize(data.search!),
    mark:one<HTMLButtonElement>('.mark',node), direct:node.querySelector<HTMLAnchorElement>('.direct')}
})
const saved = new Set(read('saved').split(',').filter(key=>entries.some(e=>e.id===key)))
let savedOnly = false
let path = ''
function theme(dark:boolean) {
  document.documentElement.dataset.theme = dark ? 'dark':'light'
  one('#theme').setAttribute('aria-label',dark ? 'Use light mode':'Use dark mode')
}
theme(read('theme')==='dark')
one('#theme').onclick = () => {
  theme(document.documentElement.dataset.theme!=='dark')
  store('theme',document.documentElement.dataset.theme!)
}
function view(mode:string) {
  shelf.classList.toggle('list',mode==='list')
  for (const name of ['list','grid']) one('#'+name).setAttribute('aria-pressed',String(name===mode))
}
view(read('view','list'))
for (const mode of ['list','grid']) one('#'+mode).onclick=()=>{view(mode); store('view',mode)}

function update() {
  let count = 0
  const groups = new Set<string>()
  const words = normalize(query.value).trim().split(/\s+/)
  for (const {node,data,search,id,mark,links,direct} of entries) {
    const bookmarked = saved.has(id)
    const frontend = data.group==='frontend'
    const shown = (!savedOnly || bookmarked) && (!path || path===data.group) &&
      (!topic.value || data.topic===topic.value || (topic.value==='Frontend' && frontend)) &&
      (!level.value || level.value===data.level) &&
      (!format.value || data.types!.split(' ').includes(format.value)) &&
      words.every(w => (search+(frontend?' frontend':'')).includes(w))
    node.hidden = !shown
    if (shown) { count++; groups.add(data.group!) }
    mark.classList.toggle('saved',bookmarked)
    mark.setAttribute('aria-pressed',String(bookmarked))
    mark.setAttribute('aria-label',(bookmarked?'Unsave ':'Save ')+data.title)
    if (direct) {
      const selected = links.find(a=>a.dataset.kind===format.value) || links[0]
      direct.setAttribute('href',selected.getAttribute('href')!)
      direct.download = selected.download
      const text = selected.textContent!.split('·')[0].trim().replace(/^Download\s+/,'')
      direct.textContent = '↓ '+text
      direct.setAttribute('aria-label','Download '+data.title+' '+text)
    }
  }
  for (const h of headings) h.hidden=!groups.has(h.id)
  one('#collection').textContent = groups.size>1?'More free books':'Free books'
  for (const a of paths) {
    if (a.dataset.path===path && !savedOnly) a.setAttribute('aria-current','true')
    else a.removeAttribute('aria-current')
  }
  one('.count').textContent=String(saved.size)
  one('#saved').setAttribute('aria-pressed',String(savedOnly))
  one('.results').textContent=count+(count===1?' book':' books')
  shelf.hidden=count===0
  one('.empty').hidden=count>0
  const blank=savedOnly && !saved.size
  one('.empty h2').textContent=blank?'No saved books yet':'No matching books'
  one('.empty p').textContent=blank?'Select the bookmark beside a title to save it on this device.':'Try a different search or clear your filters.'
}
function reset(next='', only=false) {
  savedOnly=only
  path=next
  query.value=topic.value=level.value=format.value=''
  update()
}
function go(next='', only=false) {
  history.replaceState(null,'',location.pathname+location.search+(next?'#'+next:''))
  reset(next,only)
}
function followHash() {
  const hash=location.hash.slice(1)
  reset(paths.some(a=>a.dataset.path===hash)?hash:'')
}
window.addEventListener('hashchange',followHash)
for (const a of paths) a.onclick=event=>{
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  go(a.dataset.path)
}
one('#saved').onclick=()=>go('',!savedOnly)
one('.empty button').onclick=()=>go()
for (const control of [level,topic,format]) control.onchange=update
query.oninput=update
document.addEventListener('keydown',event=>{
  if(event.key==='/' && !event.metaKey && !event.ctrlKey && !modal.open && !['INPUT','SELECT'].includes(document.activeElement?.tagName || '')){
    event.preventDefault()
    query.focus()
  }
})
for(const {id,node,template,mark} of entries){
  mark.onclick=()=>{
    if(saved.has(id)) saved.delete(id)
    else saved.add(id)
    store('saved',[...saved].join(','))
    update()
    if(node.hidden) one('#saved').focus()
  }
  const tile=one<HTMLAnchorElement>('.tile',node)
  tile.setAttribute('aria-haspopup','dialog')
  tile.onclick=event=>{
    if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return
    event.preventDefault()
    one('.details',modal).replaceChildren(template.content.cloneNode(true))
    const actions=one('.actions',modal)
    const files=all<HTMLAnchorElement>('a[download]',actions)
    const matching=files.filter(a=>a.dataset.kind===format.value)
    actions.prepend(...matching)
    actions.querySelector('a[download]')?.classList.add('primary')
    modal.showModal()
    modal.scrollTop=0
  }
}
one('.close',modal).onclick=()=>modal.close()
modal.onclick=event=>{if(event.target===modal)modal.close()}
followHash()
