import { useLocation } from 'react-router-dom'
import { isAr } from '../lib/lang'

// same page in the other language. A normal link: the page loads again with the other texts and direction
export function LangSwitch() {
  const { pathname, search, hash } = useLocation()
  const href = (isAr ? pathname : `/ar${pathname === '/' ? '' : pathname}`) + search + hash
  // both languages are always shown and the current one is filled; pressing anywhere goes to the other one
  return (
    <a className="iv-lang" dir="ltr" href={href} hrefLang={isAr ? 'en' : 'ar'} aria-label={isAr ? 'English' : 'عربي'} lang={isAr ? 'en' : 'ar'}>
      <span data-on={!isAr || undefined}>EN</span><span data-on={isAr || undefined}>عربي</span>
    </a>
  )
}
