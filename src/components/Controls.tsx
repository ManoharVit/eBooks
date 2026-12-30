import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { icons } from '../icons'
import { bindDetails, connectShelf, normalize, showEntries, type Shelf } from '../scripts/shelf'

interface Props {
  topics: string[]
  count: number
  paid: number
  paths: { id:string, label:string, intro:string }[]
}
const levels = ['Beginner','Beginner–Intermediate','Intermediate','Advanced']
const formats = ['PDF','Notebooks','HTML','EPUB','Reference']
const reset = { query:'', topic:'', level:'', format:'', path:'', savedOnly:false }
function read(key:string) {
  try { return localStorage.getItem('ebooks.'+key) || '' } catch { return '' }
}
function store(key:string, value:string) {
  try { localStorage.setItem('ebooks.'+key,value) } catch { /* Session-only preferences */ }
}
function Icon({name}:{name:keyof typeof icons}) {
  return <svg className={'icon glyph-'+name+(name==='bookmark'?' savedIcon':'')}
    aria-hidden="true" viewBox="0 0 24 24" dangerouslySetInnerHTML={{__html:icons[name]}}/>
}

export default function Controls({topics,count,paid,paths}:Props) {
  const [catalog,setCatalog] = useState<Shelf|null>(null)
  const [filters,setFilters] = useState(reset)
  const [saved,setSaved] = useState<Set<string>>(new Set())
  const [view,setView] = useState<'list'|'grid'>('list')
  const [dark,setDark] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const savedButton = useRef<HTMLButtonElement>(null)
  useEffect(()=>{
    const shelf = connectShelf()
    const ids = new Set(shelf.entries.map(e=>e.id))
    setSaved(new Set(read('saved').split(',').filter(id=>ids.has(id))))
    setView(read('view')==='grid'?'grid':'list')
    setDark(read('theme')==='dark')
    setCatalog(shelf)
    function followHash(){
      const path=location.hash.slice(1)
      setFilters({...reset, path:['buy','essential'].includes(path)||paths.some(p=>p.id===path)?path:''})
    }
    function shortcut(event:KeyboardEvent){
      if(event.key==='/' && !event.metaKey && !event.ctrlKey && !shelf.modal.open &&
        !['INPUT','SELECT'].includes(document.activeElement?.tagName || '')){
        event.preventDefault()
        input.current?.focus()
      }
    }
    followHash()
    window.addEventListener('hashchange',followHash)
    document.addEventListener('keydown',shortcut)
    return ()=>{
      window.removeEventListener('hashchange',followHash)
      document.removeEventListener('keydown',shortcut)
    }
  },[paths])

  useEffect(()=>{
    if(!catalog)return
    document.documentElement.dataset.theme=dark?'dark':'light'
    catalog.shelf.classList.toggle('list',view==='list')
    store('theme',dark?'dark':'light')
    store('view',view)
  },[catalog,dark,view])
  useEffect(()=>{if(catalog)store('saved',[...saved].join(','))},[catalog,saved])
  useEffect(()=>{if(catalog)return bindDetails(catalog,filters.format)},[catalog,filters.format])

  const visible = useMemo(()=>{
    const words=normalize(filters.query).trim().split(/\s+/)
    return new Set(catalog?.entries.filter(({id,data,search})=>
      (filters.savedOnly ? saved.has(id) :
        filters.path==='essential' ? data.essential==='true' :
        filters.path ? filters.path===data.group :
        data.group!=='buy' || !!filters.query.trim()) &&
      (!filters.topic || filters.topic===data.topic || (filters.topic==='AI & ML' && data.group==='ml')) &&
      (!filters.level || filters.level===data.level) &&
      (!filters.format || data.types!.split(' ').includes(filters.format)) &&
      words.every(word=>search.includes(word))
    ).map(entry=>entry.id))
  },[catalog,filters,saved])
  useEffect(()=>{if(catalog)showEntries(catalog,visible,filters.format)},[catalog,visible,filters.format])

  function setPath(path:string) {
    const href=location.pathname+location.search+(path?'#'+path:'')
    if (location.protocol!=='file:') history.replaceState(null,'',href)
  }
  function go(path='',savedOnly=false) {
    setPath(path)
    setFilters({...reset,path,savedOnly})
  }
  function select(id:string, value:string) {
    let path = filters.path
    if (id==='format' && !filters.savedOnly) {
      if (value==='Reference') path='buy'
      else if (path==='buy') path=''
      if (path!==filters.path) setPath(path)
    }
    setFilters({...filters,path,[id]:value})
  }
  function toggle(id:string) {
    const next=new Set(saved)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSaved(next)
    if (filters.savedOnly) savedButton.current?.focus()
  }
  const blank = filters.savedOnly && saved.size===0
  const total = catalog ? visible.size : count
  const allResults = !filters.path && !!filters.query.trim()
  const activeShelf = filters.savedOnly || filters.path==='essential' || allResults
    ? null : filters.path==='buy' ? 'buy' : ''
  const selectors = [
    ['topic','Topic','All topics',topics],
    ['level','Reading level','All levels',levels],
    ['format','Format','All formats',formats]
  ] as const

  return <>
    {catalog && createPortal(<>
      <button className="action" ref={savedButton} id="saved" aria-pressed={filters.savedOnly}
        onClick={()=>go('',!filters.savedOnly)}>
        <Icon name="bookmark"/>Saved <span className="count">{saved.size}</span>
      </button>
      <span className="divider"/>
      <button className="action" id="theme" aria-label={dark?'Use light mode':'Use dark mode'}
        onClick={()=>setDark(!dark)}><Icon name={dark?'sun':'moon'}/></button>
    </>,catalog.actions)}
    <section className="goals" aria-labelledby="start">
      <h2 id="start">Where do you want to start?</h2>
      <div>{paths.map(p=>
        <a key={p.id} href={'#'+p.id} data-goal={p.id}
          aria-current={filters.path===p.id?'true':undefined}
          onClick={e=>{
            if(e.ctrlKey||e.altKey||e.shiftKey||e.metaKey)return
            e.preventDefault()
            go(filters.path===p.id?'':p.id)
            if(matchMedia('(max-width:700px)').matches)
              document.querySelector('.pathbar')?.scrollIntoView()
          }}><strong>{p.label}</strong>{p.intro}</a>
      )}</div>
    </section>
    <div className="pathbar flex items-center gap-4 sm:gap-7" role="group" aria-label="Shelves">
      {[{id:'',label:'Free books',count},{id:'buy',label:'Worth buying',count:paid}].map(p=>
        <a key={p.id} href={'#'+(p.id||'shelf')} data-path={p.id}
          aria-current={p.id===activeShelf?'true':undefined}
          onClick={e=>{
            if(e.ctrlKey||e.altKey||e.shiftKey||e.metaKey)return
            e.preventDefault()
            go(p.id)
          }}>{p.label}<span className="ml-1.5 tabular-nums">{p.count}</span></a>
      )}
    </div>
    <section className="tools" aria-label="Find books">
      <label className="search">
        <Icon name="search"/>
        <input id="query" ref={input} type="search" autoComplete="off" placeholder="Search books"
          aria-label="Search books" value={filters.query}
          onChange={e=>setFilters({...filters,query:e.target.value})}/>
        <kbd>/</kbd>
      </label>
      {selectors.map(([id,label,placeholder,items])=>
        <label className="filter" key={id}>
          <select id={id} aria-label={label} value={filters[id]}
            onChange={e=>select(id,e.target.value)}>
            <option value="">{placeholder}</option>
            {items.map(item=><option key={item} value={item}>{item==='Reference'?'Publisher links':item}</option>)}
          </select>
          <Icon name="down"/>
        </label>
      )}
      <span className="results" aria-live="polite">{total+(total===1?' result':' results')}</span>
      <div className="switch" role="group" aria-label="View">
        {(['grid','list'] as const).map(mode=>
          <button key={mode} id={mode} aria-label={mode==='grid'?'Grid view':'List view'}
            aria-pressed={mode===view} onClick={()=>setView(mode)}><Icon name={mode}/></button>)}
      </div>
    </section>
    {catalog?.entries.map(({holder,id,data})=>createPortal(
      <button className={saved.has(id)?'mark saved':'mark'} aria-pressed={saved.has(id)}
        aria-label={(saved.has(id)?'Unsave ':'Save ')+data.title}
        onClick={()=>toggle(id)}><Icon name="bookmark"/></button>,holder,id))}
    {catalog && createPortal(<div className="empty" hidden={total>0}>
      <h2>{blank?'No saved books yet':'No matching books'}</h2>
      <p>{blank?'Select the bookmark beside a title to save it on this device.':'Try a different search or clear your filters.'}</p>
      <button onClick={()=>go()}>Show free books</button>
    </div>,catalog.empty)}
  </>
}
