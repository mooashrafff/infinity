// Google Tag Manager, which sends to Google Analytics and the Meta Pixel of the ads. Nothing of Google or Meta is loaded before the visitor presses Accept (components/Cookies.jsx).
// Never send names, phones, emails, messages or WhatsApp links in an event: they can hold a guest's details.
const ID = 'GTM-NW5MCCSJ'
const KEY = 'iv-cookies' // 'yes' or 'no'

let on = false
function gtag() { window.dataLayer.push(arguments) } // Google reads `arguments`, a normal array does nothing

// null = not asked yet, also when the browser doesn't let us remember it
export function choice() {
  try { return localStorage.getItem(KEY) } catch { return null }
}

export function choose(answer) {
  try { localStorage.setItem(KEY, answer) } catch { /* private mode: asked again next time */ }
  if (answer === 'yes') return start()
  if (!on) return
  // Google and Meta are already in this page: remove their cookies and load the page without it
  for (const name of document.cookie.split(/; ?/).map((c) => c.split('=')[0]).filter((n) => /^(_ga|_gcl|_fbp|_fbc)/.test(n))) {
    for (const domain of [location.hostname, location.hostname.replace(/^www/, '')]) document.cookie = `${name}=; max-age=0; path=/; domain=${domain}`
  }
  location.reload()
}

export function start() {
  // the real site only, so trying things out doesn't count as visits. VITE_GTM=1 is for testing
  if (on || !(/(^|\.)infinityvibes\.net$/.test(location.hostname) || import.meta.env.VITE_GTM)) return
  on = true
  window.dataLayer = window.dataLayer || []
  // only after Accept, and the banner says it is also for the ads
  gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted' })
  gtag('js', new Date())
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
  document.head.append(Object.assign(document.createElement('script'), { async: true, src: `https://www.googletagmanager.com/gtm.js?id=${ID}` }))
}

// Opened pages are counted by Google itself. Ours: booking_started, booking_sent, custom_trip, message_sent, whatsapp_click
export function track(event, details = {}) {
  if (on) gtag('event', event, details)
}
