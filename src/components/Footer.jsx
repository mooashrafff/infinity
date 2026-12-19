import { Link } from 'react-router-dom'
import { AppIcon } from './AppIcon'
import { Button } from './Button'
import logo from '../assets/logos/badge-main.png'

import { links } from '../data/links'
import { CookieSettings } from './Cookies'
import { useContent, waLink } from '../lib/content'
import { NavLink } from './NavLink'
import { path, tr } from '../lib/lang'

export function Footer() {
  const c = useContent('contact')
  const contact = [
    ...(c.instagram ? [{ label: 'Instagram', href: c.instagram, external: true }] : []),
    ...(c.tiktok ? [{ label: 'TikTok', href: c.tiktok, external: true }] : []),
    ...(c.linkedin ? [{ label: 'LinkedIn', href: c.linkedin, external: true }] : []),
    { label: 'WhatsApp', href: waLink(c.whatsapp), external: true },
    ...(c.email ? [{ label: 'Email', href: `mailto:${c.email}` }] : []),
    { label: 'Partner with us', href: path('/partners'), plain: true },
  ]
  return (
    <footer className="iv-footer">
      <div className="iv-footer__main">
        <div className="iv-footer__brand">
          <img src={logo} alt="Infinity Vibes" width="88" height="88" />
          <p className="body">{c.footer}</p>
          <Button href="/contact">{tr('Contact Us')}</Button>
        </div>
        <nav className="iv-footer__col" aria-label={tr('Footer')}>
          <span className="caption">{tr('Explore')}</span>
          <ul>
            {[...links, { label: 'FAQ', href: '/faq' }].map((l) => <li key={l.href} className={l.href === '/contact' ? 'iv-footer__wide' : undefined}><NavLink {...l} /></li>)}
            <li className="iv-footer__phone"><a href={path('/partners')}>{tr('Partner with us')}</a></li>
          </ul>
        </nav>
        <div className="iv-footer__col">
          <span className="caption">{tr('Get in touch')}</span>
          <ul>
            {contact.map(({ label, href, external, plain }) => <li key={label} className={plain ? 'iv-footer__wide' : undefined}><a href={href} {...(external && { target: '_blank', rel: 'noreferrer' })}>{!plain && <AppIcon name={label} size={20} />}<span>{tr(label)}</span></a></li>)}
          </ul>
        </div>
      </div>
      <div className="iv-footer__bar caption">
        <span>© {new Date().getFullYear()} Infinity Vibes</span>
        <span className="iv-footer__legal"><Link to="/terms">{tr('Terms & Conditions')}</Link><Link to="/privacy">{tr('Privacy Policy')}</Link><CookieSettings /></span>
      </div>
    </footer>
  )
}
