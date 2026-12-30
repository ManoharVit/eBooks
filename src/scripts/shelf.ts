// The catalog and its real links are static HTML. React controls visibility
// and the selected format without sending a second copy of the catalog.
const one = <T extends HTMLElement = HTMLElement>(parent:ParentNode, selector:string) =>
  parent.querySelector<T>(selector)!

export const normalize = (s:string) => s.normalize('NFD').toLowerCase()
  .replace(/[\u0300-\u036f’'.]/g, '')

export function connectShelf() {
  const shelf = one(document, '#shelf')
  const modal = one<HTMLDialogElement>(document, 'dialog')
  const headings = Array.from(shelf.querySelectorAll('h2'))
  const entries = Array.from(shelf.querySelectorAll('article'), node => {
    const data = node.dataset
    const template = one<HTMLTemplateElement>(node,'template')
    const links = Array.from(template.content.querySelectorAll<HTMLAnchorElement>('a[download]'))
    return {
      node, data, template, links, id:data.key!,
      search:normalize(data.search! + (data.group==='frontend' ? ' frontend' : '')),
      holder:one(node,'.bookmark-holder'),
      direct:node.querySelector<HTMLAnchorElement>('.direct')
    }
  })
  return {shelf, modal, headings, entries, actions:one(document,'#user-actions'), empty:one(document,'#empty-state')}
}

export type Shelf = ReturnType<typeof connectShelf>
export type Entry = Shelf['entries'][number]

export function showEntries({shelf,headings,entries}:Shelf, visible:Set<string>, format:string) {
  const groups = new Set<string>()
  for (const {node,data,id,links,direct} of entries) {
    node.hidden = !visible.has(id)
    if (node.hidden) continue
    groups.add(data.group!)
    if (!direct) continue
    const selected = links.find(a=>a.dataset.kind===format) || links[0]
    if (direct.download===selected.download) continue
    direct.setAttribute('href',selected.getAttribute('href')!)
    direct.download = selected.download
    direct.textContent = '↓ '+selected.dataset.label
    direct.setAttribute('aria-label','Download '+data.title+' '+selected.dataset.label)
  }
  for (const h of headings) h.hidden=!groups.has(h.id)
  one(shelf,'#collection').textContent=groups.size>1?'More free books':'Free books'
  shelf.hidden=!visible.size
}

export function bindDetails({entries,modal}:Shelf, format:string) {
  const controller = new AbortController()
  const {signal} = controller
  for(const {node,template} of entries){
    const tile = one<HTMLAnchorElement>(node,'.tile')
    tile.setAttribute('aria-haspopup','dialog')
    tile.addEventListener('click',event=>{
      if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return
      event.preventDefault()
      one(modal,'.details').replaceChildren(template.content.cloneNode(true))
      const actions=one(modal,'.actions')
      const files = Array.from(actions.querySelectorAll<HTMLAnchorElement>('a[download]'))
      actions.prepend(...files.filter(a=>a.dataset.kind===format))
      actions.querySelector('a[download]')?.classList.add('primary')
      modal.showModal()
      modal.scrollTop=0
    },{signal})
  }
  modal.addEventListener('keydown', event=>{
    if(event.key!=='Tab' || event.altKey || event.ctrlKey || event.metaKey)return
    const items = Array.from(modal.querySelectorAll<HTMLElement>('button:not([disabled]),a[href]'))
    const current = items.indexOf(document.activeElement as HTMLElement)
    if(current<0 || !items.length)return
    event.preventDefault()
    items[(current+(event.shiftKey?-1:1)+items.length)%items.length].focus()
  },{signal})
  one(modal,'.close').addEventListener('click',()=>modal.close(),{signal})
  modal.addEventListener('click',event=>{if(event.target===modal)modal.close()},{signal})
  return () => controller.abort()
}
