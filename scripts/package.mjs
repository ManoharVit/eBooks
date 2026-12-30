import { readFileSync, writeFileSync, cpSync } from 'node:fs'
import { basename, resolve } from 'node:path'
import { build } from 'vite'

// Astro splits shared React code into chunks. Rebundle the generated entry
// with its imports so a downloaded index.html also runs from file://.
const source = readFileSync('dist/index.html', 'utf8')
const modules = [...source.matchAll(/<script type="module" src="([^"]+)"><\/script>/g)]
let html = source
for (const [tag,url] of modules) {
  const result = await build({
    configFile: false,
    publicDir: false,
    build: {
      write: false,
      rolldownOptions: {
        input: resolve('dist/_astro',basename(url)),
        output: { codeSplitting: false }
      }
    }
  })
  const [entry, ...extra] = result.output
  if (extra.length || entry?.type !== 'chunk' || entry.imports.length || entry.dynamicImports.length)
    throw Error('The shelf needs a self-contained client bundle')
  const js = entry.code.replace(/<\/script/gi, '<\\/script')
  html = html.replace(tag, () => '<script type="module">'+js+'</script>')
}
if (html.includes('/_astro/') || !html.includes('<script type="module">'))
  throw Error('Unexpected Astro output. Verify the offline page before publishing.')
writeFileSync('dist/index.html',html)
for (const name of ['books','covers','manifest.json','SOURCES.md','.nojekyll'])
  cpSync(name,'dist/'+name,{recursive:true,dereference:true})
