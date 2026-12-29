import { defineConfig } from 'astro/config'
import tailwind from '@tailwindcss/vite'

export default defineConfig({
  site: 'https://manoharvit.github.io',
  base: '/eBooks',
  output: 'static',
  build: { inlineStylesheets: 'always' },
  vite: { plugins: [tailwind()] },
  devToolbar: { enabled: false }
})
