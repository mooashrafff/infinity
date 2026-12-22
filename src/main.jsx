import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/tokens.css'
import './components/components.css'
import './components/hero.css'
import './components/nav.css'
import './components/destinations.css'
import './components/offer.css'
import './components/quotes.css'
import './components/footer.css'
import './components/partners.css'
import './components/marketing.css'
import './components/abouthero.css'
import './components/vision.css'
import './components/team.css'
import './components/values.css'
import './components/faq.css'
import './components/trip.css'
import './components/numbers.css'
import './components/barrel.css'
import './components/cta.css'
import './components/events.css'
import './components/casestudy.css'
import './components/home.css'
import './components/journey.css'
import './components/custom.css'
import './components/contact.css'
import './components/cookies.css'
import './components/loader.css'
import './index.css'
import './styles/arabic.css'
import App from './App.jsx'
import { earlyLoader } from './components/earlyLoader'
import { photoRescue, tripsPromise } from './lib/api'
import { contentPromise } from './lib/content'
import { load } from './lib/load'
import { base, isAr, setBuiltIn } from './lib/lang'

photoRescue()
const appIsHere = earlyLoader()
contentPromise()
// the browser restores the old scroll offset on reload before trips have loaded, landing mid-page: Layout owns scrolling instead
history.scrollRestoration = 'manual'

if (isAr) {
  document.documentElement.lang = 'ar'
  document.documentElement.dir = 'rtl'
  // only Arabic visitors download the Arabic texts
  const [{ ar }] = await Promise.all([load(() => import('./data/ar')), contentPromise()])
  setBuiltIn(ar)
}

const trips = tripsPromise().catch(() => {}) // start loading trips before React renders; pages show the error themselves
const root = document.getElementById('root')
// the page already shows its text (vite.config.js put it there): keep it until everything is here, so nothing flashes or moves
if (root.hasChildNodes()) {
  await Promise.all([contentPromise(), trips])
  document.documentElement.classList.add('iv-drawn')
}
appIsHere()
createRoot(root).render(
  <StrictMode>
    <BrowserRouter basename={base}><App /></BrowserRouter>
  </StrictMode>,
)
