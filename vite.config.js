import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build, defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { SITE, arPath, pages } from './src/data/seo.js'
import { ar } from './src/data/ar.js'
import { pageHtml, versions } from './src/lib/head.js'

// After the build: one html file per page and language with its real text, title and description, for link previews and
// crawlers that don't run JavaScript (Cloudflare serves events.html at /events), plus sitemap.xml.
// The app takes over as soon as it has loaded (src/main.jsx). Trip pages also get their title, photo and price live: functions/.
function seoFiles() {
  let out, root
  return {
    name: 'seo-files',
    apply: 'build',
    configResolved(c) { root = c.root; out = join(c.root, c.build.outDir) },
    async closeBundle() {
      const shell = readFileSync(join(out, 'index.html'), 'utf8')
      const save = (url, html) => {
        const file = join(out, url === '/' ? 'index.html' : `${url.slice(1)}.html`)
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, html)
      }
      // the empty page: for the admin, and for addresses without a page (Cloudflare answers those with 404.html)
      const empty = pageHtml(shell, { path: null, ...pages['/'] })
      save('/404', empty)
      // what makes /admin an app on the phone. In the page itself, so "Add to Home Screen" always finds it
      save('/admin', empty.replace('</head>', '  <link rel="manifest" href="/admin.webmanifest" />\n    <meta name="apple-mobile-web-app-title" content="Infinity Admin" />\n  </head>'))

      const temp = join(root, 'node_modules/.iv-prerender')
      await build({
        root, configFile: false, logLevel: 'warn', plugins: [react()],
        build: { ssr: 'src/prerender.jsx', outDir: temp, emptyOutDir: true, rollupOptions: { output: { entryFileNames: 'prerender.mjs' } } },
      })

      // the photos of a page for Google Images: the ones with a description, without logos and icons
      const pictures = {}
      const picturesIn = (html = '') => [...new Set([...html.matchAll(/<img [^>]*>/g)].flatMap(([tag]) => {
        const src = tag.match(/ src="([^"]+)"/)?.[1], alt = tag.match(/ alt="([^"]+)"/)?.[1]
        return !src || !alt || /^data:|^\/assets\/|\/instapay|\/clients?\//.test(src) || / logo$|^شعار /.test(alt) ? [] : [src.startsWith('/') ? SITE + src : src]
      }))]

      let trips = [], tripHeads = [], eventHeads = []
      for (const lang of ['en', 'ar']) {
        globalThis.location = { pathname: lang === 'ar' ? '/ar' : '/' } // src/lib/lang.js reads the language from it
        const site = await import(`${pathToFileURL(join(temp, 'prerender.mjs'))}?${lang}`)
        const heads = await site.start().catch((e) => { console.warn(`prerender: trips could not be loaded (${e.message})`); return [] })
        if (lang === 'en') { tripHeads = heads.filter((h) => h.path.startsWith('/trips/')); eventHeads = heads.filter((h) => !h.path.startsWith('/trips/')); trips = heads.map((h) => h.path) }
        const fixed = Object.entries(pages).map(([path, p]) => ({ path, title: lang === 'ar' ? ar[p.title] : p.title, description: lang === 'ar' ? ar[p.description] : p.description }))
        for (const head of [...fixed, ...heads]) {
          // a page that can't be drawn is still published, the app fills it in like before
          const body = await site.page(head.path).catch((e) => { console.warn(`prerender: ${lang} ${head.path}: ${e.message}`) })
          const url = lang === 'ar' ? arPath(head.path) : head.path
          pictures[url] = picturesIn(body)
          save(url, pageHtml(shell, { lang, ...head, body }))
        }
      }
      delete globalThis.location

      // a plain summary for AI assistants (llms.txt)
      const line = (p, h) => `- [${h.title.split(' | ')[0]}](${SITE}${p}): ${h.description}`
      writeFileSync(join(out, 'llms.txt'), [
        '# Infinity Vibes', '', `> ${pages['/'].description}`, '',
        ...(tripHeads.length ? ['## Trips, all from Cairo', ...tripHeads.map((h) => line(h.path, h)), ''] : []),
        ...(eventHeads.length ? ['## More events we ran', ...eventHeads.map((h) => line(h.path, h)), ''] : []),
        '## More', ...Object.entries(pages).filter(([p]) => !['/', '/terms', '/privacy'].includes(p)).map(([p, h]) => line(p, h)), '',
        `Every page is also in Arabic, for example ${SITE}/ar/trips`, 'Email: info@infinityvibes.net', 'Instagram: https://www.instagram.com/infinityvibes.eg/', '',
      ].join('\n'))

      pictures['/'].unshift(`${SITE}/imgs/logo.jpeg`)

      // published trips and events at build time; new ones are still found through the links on the site
      const urls = [...Object.keys(pages), ...trips].flatMap((p) => {
        const links = versions(p).map(([lang, href]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${href}"/>`).join('')
        return [p, arPath(p)].map((x) => `  <url><loc>${SITE}${x}</loc>${links}${(pictures[x] ?? []).map((src) => `<image:image><image:loc>${src}</image:loc></image:image>`).join('')}</url>`)
      }).join('\n')
      writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}\n</urlset>\n`)
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // on this computer: what functions/photos does on Cloudflare
  const proxy = { '/photos': { target: loadEnv(mode, '.').VITE_SUPABASE_URL, changeOrigin: true, rewrite: (p) => p.replace('/photos', '/storage/v1/object/public/trips') } }
  return {
  server: { proxy }, preview: { proxy },
  // a dot before the hash: browsers kept a wrong answer under the old names (name-hash.js) for up to a year
  build: { rollupOptions: { output: { chunkFileNames: 'assets/[name].[hash].js' } } },
  plugins: [react(), seoFiles()],
}})
