// Used by the build only (vite.config.js): draws a page as html, with the texts, trips and prices of that moment.
// The language comes from `location`, so the build loads this file once per language.
import { prerenderToNodeStream } from 'react-dom/static'
import { StaticRouter } from 'react-router-dom'
import App from './App.jsx'
import { ar } from './data/ar'
import { seatsPromise, tripsPromise } from './lib/api'
import { contentPromise } from './lib/content'
import { allEvents, eventHead } from './lib/events'
import { pages } from './data/seo'
import { tripHead } from './lib/head'
import { base, isAr, setBuiltIn, tr } from './lib/lang'

export async function start() {
  if (isAr) setBuiltIn(ar)
  const content = await contentPromise()
  const [trips, seats] = await Promise.all([tripsPromise(), seatsPromise()])
  // the pages of the trips and of the events of /admin (the written case studies are in seo.js)
  const events = allEvents(content).filter((e) => !pages[e.path]).map((e) => eventHead(e, tr))
  return [...trips.map(({ row }) => tripHead({ trip: row, seats, t: tr, lang: isAr ? 'ar' : 'en' })), ...events]
}

export async function page(path) {
  let failed
  const { prelude } = await prerenderToNodeStream(
    <StaticRouter basename={base} location={base + path}><App /></StaticRouter>,
    { onError: (e) => { failed = e }, progressiveChunkSize: Infinity }, // Infinity: never moves parts of the page to the end with a script
  )
  let html = ''
  for await (const chunk of prelude) html += chunk
  if (failed) throw failed
  return html
}
