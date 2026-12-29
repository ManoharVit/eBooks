import { readFileSync, writeFileSync, cpSync } from 'node:fs'
import { basename } from 'node:path'

// Keep the generated page portable for a local checkout and GitHub Pages.
const source = readFileSync('dist/index.html','utf8')
const html = source.replace(/<script type="module" src="([^"]+)"><\/script>/g, (_, url) => {
  const script = readFileSync('dist/_astro/'+basename(url),'utf8')
  return '<script type="module">'+script+'</script>'
})
if (html.includes('/_astro/')) throw Error('Unexpected linked asset. Check the Astro output.')
writeFileSync('dist/index.html',html)
for (const name of ['books','covers','manifest.json','SOURCES.md','.nojekyll'])
  cpSync(name,'dist/'+name,{recursive:true,dereference:true})
