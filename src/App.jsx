import { Component, Suspense, lazy, useEffect, useLayoutEffect, useRef } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { Nav } from './components/Nav'
import { Footer } from './components/Footer'
import Home from './pages/Home'
import DestinationsPage from './pages/DestinationsPage'
import AboutPage from './pages/AboutPage'
import EventsPage from './pages/EventsPage'
import MarketingPage from './pages/MarketingPage'
import PartnersPage from './pages/PartnersPage'
import TripPage from './pages/TripPage'
import LegalPage from './pages/LegalPage'
import JourneyPage from './pages/JourneyPage'
import ContactPage from './pages/ContactPage'
import FaqPage from './pages/FaqPage'
import CaseStudyPage from './pages/CaseStudyPage'
import { Headline } from './components/Headline'
import { Cookies } from './components/Cookies'
import { PageLoader } from './components/Loader'
import { Button } from './components/Button'
import { pages } from './data/seo'
import { setSeo } from './lib/seo'
import { load } from './lib/load'
import { tr } from './lib/lang'

// own chunk: visitors never download the admin code or supabase-js
const AdminPage = lazy(() => load(() => import('./admin/AdminPage')))

function Notice({ title, text, children }) {
  return (
    <section className="iv-legal" role="alert">
      <Headline as="h1" size="l">{title}<span className="iv-dot">.</span></Headline>
      <p className="body-l">{text}</p>
      {children}
    </section>
  )
}

const NotFound = () => <Notice title={tr('Page not found')} text={tr('That page does not exist or has moved.')}><Button href="/" variant="primary">{tr('Back home')}</Button></Notice>

// links from before /destinations became /trips (Cloudflare redirects them too, see public/_redirects)
function OldTrip() {
  const { slug = '' } = useParams()
  return <Navigate to={`/trips${slug && `/${slug}`}${useLocation().search}`} replace />
}

// catches render errors and failed data loads (tripsPromise rejects) for the page below it; retry reloads to refetch
class ErrorBoundary extends Component {
  state = { error: null }
  static getDerivedStateFromError(error) { return { error } }
  componentDidCatch(error, info) { console.error(error, info.componentStack) } // ponytail: console only, wire Sentry here if needed
  render() {
    if (!this.state.error) return this.props.children
    return (
      <Notice title={tr('Something went wrong')} text={tr(this.state.error.message)}>
        <Button variant="primary" onClick={() => location.reload()}>{tr('Try again')}</Button>
      </Notice>
    )
  }
}

function Layout() {
  const { pathname, hash } = useLocation()
  // the first page was already on screen when the app took over (main.jsx), so its entrance animations only run on the next ones
  const first = useRef(pathname)
  useLayoutEffect(() => { if (pathname !== first.current) document.documentElement.classList.remove('iv-drawn') }, [pathname])
  useEffect(() => {
    const path = pathname.replace(/(.)\/$/, '$1')
    if (pages[path]) setSeo({ ...pages[path], path })
    else if (!/^\/(trips|events)\//.test(path)) setSeo({ title: 'Page not found | Infinity Vibes', path: null }) // trip and event pages set their own
  }, [pathname])
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0)
      return
    }
    // the router renders after load, so the browser's own hash scroll misses: do it once the page has laid out
    // sections appear once their content has loaded, so keep looking for a few seconds
    const stop = Date.now() + 6000
    const t = setInterval(() => {
      const el = document.getElementById(hash.slice(1))
      el?.scrollIntoView()
      if (el || Date.now() > stop) clearInterval(t)
    }, 50)
    return () => clearInterval(t)
  }, [pathname, hash])
  return (
    <>
      <Nav />
      <main key={pathname} className="iv-page">
        <ErrorBoundary>
          <Suspense fallback={<p className="iv-loading" role="status">{tr('Loading...')}</p>}><Outlet /></Suspense>
        </ErrorBoundary>
      </main>
      <Suspense fallback={null}><Footer /></Suspense>
      <Cookies />
      <PageLoader />
    </>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="admin" element={<ErrorBoundary><Suspense fallback={<p className="iv-loading">{tr('Loading...')}</p>}><AdminPage /></Suspense></ErrorBoundary>} />
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="trips" element={<DestinationsPage />} />
        <Route path="trips/:slug" element={<TripPage />} />
        <Route path="destinations/:slug?" element={<OldTrip />} />
        <Route path="events" element={<EventsPage />} />
        <Route path="events/:slug" element={<CaseStudyPage notFound={<NotFound />} />} />
        <Route path="marketing" element={<MarketingPage />} />
        <Route path="partners" element={<PartnersPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="our-journey" element={<JourneyPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="faq" element={<FaqPage />} />
        <Route path="terms" element={<LegalPage doc="terms" />} />
        <Route path="privacy" element={<LegalPage doc="privacy" />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
