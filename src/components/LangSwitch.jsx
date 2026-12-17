import { useLocation } from 'react-router-dom'
import { isAr } from '../lib/lang'

// same page in the other language. A normal link: the page loads again with the other texts and direction
export function LangSwitch() {
  const { pathname, search, hash } = useLocation()
  const href = (isAr ? pathname : `/ar${pathname === '/' ? '' : pathname}`) + search + hash
  return <a className="iv-lang" href={href} lang={isAr ? 'en' : 'ar'} hrefLang={isAr ? 'en' : 'ar'}>{isAr ? 'English' : 'عربي'}</a>
}
