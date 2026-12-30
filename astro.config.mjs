import { defineConfig } from 'astro/config'
import react from '@astrojs/react'
import tailwind from '@tailwindcss/vite'

export default defineConfig({
  site: 'https://manoharvit.github.io',
  base: '/eBooks',
  integrations: [react()],
  output: 'static',
  build: { inlineStylesheets: 'always' },
  vite: { plugins: [tailwind()] },
  devToolbar: { enabled: false }
})
