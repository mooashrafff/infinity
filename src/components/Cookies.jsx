import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from './Button'
import { choice, choose, start, track } from '../lib/track'
import { tr } from '../lib/lang'

// The small cookie message. Asked once; "Cookie settings" in the footer opens it again.
export function Cookies() {
  const [open, setOpen] = useState(false) // not in the html the build makes
  useEffect(() => {
    const saved = choice()
    if (saved === 'yes') start()
    setOpen(!saved)
    const ask = () => setOpen(true)
    // every WhatsApp link on the site; only the page is sent, never the link
    const click = (e) => { if (e.target.closest?.('a[href*="//wa.me/"]')) track('whatsapp_click', { page: location.pathname }) }
    window.addEventListener('iv-cookies', ask)
    document.addEventListener('click', click, true)
    return () => {
      window.removeEventListener('iv-cookies', ask)
      document.removeEventListener('click', click, true)
    }
  }, [])
  if (!open) return null
  const answer = (a) => { setOpen(false); choose(a) }
  return (
    <section className="iv-cookies" aria-labelledby="iv-cookies-title">
      <h2 id="iv-cookies-title">{tr('Help us make the site better')}<span className="iv-dot">.</span></h2>
      <p>{tr('With your OK, we use cookies to see which trips and pages people like and to measure our ads on Google, Facebook and Instagram. We never give them your name or phone number.')} <Link to="/privacy">{tr('Privacy Policy')}</Link></p>
      <div>
        <Button onClick={() => answer('yes')}>{tr('Accept')}</Button>
        <Button variant="outline" onClick={() => answer('no')}>{tr('No thanks')}</Button>
      </div>
    </section>
  )
}

export const CookieSettings = () => <button type="button" onClick={() => window.dispatchEvent(new Event('iv-cookies'))}>{tr('Cookie settings')}</button>
