import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { SITE, arPath, pages } from './src/data/seo.js'
import { ar } from './src/data/ar.js'

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

// the two languages of a page, so Google shows each visitor the right one
const versions = (path) => [['en', SITE + path], ['ar', SITE + arPath(path)], ['x-default', SITE + path]]

// After the build: one html file per fixed page and language, so link previews and crawlers that don't run JavaScript get the right
// title and description (Cloudflare serves events.html at /events), plus sitemap.xml. Trip pages set theirs in the browser.
function seoFiles(env) {
  let out
  return {
    name: 'seo-files',
    apply: 'build',
    configResolved(c) { out = join(c.root, c.build.outDir) },
    async closeBundle() {
      const html = readFileSync(join(out, 'index.html'), 'utf8')
      mkdirSync(join(out, 'ar'), { recursive: true })
      const save = (path, url, title, description, page) => writeFileSync(join(out, `${url.slice(1)}.html`), page
        .replace(/<title>.*?<\/title>/, () => [`<title>${esc(title)}</title>`, `<link rel="canonical" href="${SITE}${url}" />`, `<meta property="og:url" content="${SITE}${url}" />`,
          ...versions(path).map(([lang, href]) => `<link rel="alternate" hreflang="${lang}" href="${href}" />`)].join('\n    '))
        .replace(/(<meta (?:property="og:title") content=")[^"]*/, (_, a) => a + esc(title))
        .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, (_, a) => a + esc(description)))
      for (const [path, { title, description }] of Object.entries(pages)) {
        if (path !== '/') save(path, path, title, description, html) // index.html also answers every other address, so it stays neutral
        save(path, arPath(path), ar[title], ar[description], html.replace('<html lang="en">', '<html lang="ar" dir="rtl">'))
      }
      // published trips at build time; new ones are still found through the links on the site
      let trips = []
      try {
        const key = env.VITE_SUPABASE_ANON_KEY
        const res = await fetch(`${env.VITE_SUPABASE_URL}/rest/v1/trips?published=eq.true&select=slug`, { headers: { apikey: key }, signal: AbortSignal.timeout(10000) })
        if (res.ok) trips = (await res.json()).map((t) => `/destinations/${t.slug}`)
      } catch { console.warn('sitemap: trips could not be loaded, listing the fixed pages only') }
      const urls = [...Object.keys(pages), ...trips].flatMap((p) => {
        const links = versions(p).map(([lang, href]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${href}"/>`).join('')
        return [p, arPath(p)].map((x) => `  <url><loc>${SITE}${x}</loc>${links}</url>`)
      }).join('\n')
      writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`)
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  // a dot before the hash: browsers kept a wrong answer under the old names (name-hash.js) for up to a year
  build: { rollupOptions: { output: { chunkFileNames: 'assets/[name].[hash].js' } } },
  plugins: [react(), seoFiles(loadEnv(mode, import.meta.dirname, 'VITE_'))],
}))
