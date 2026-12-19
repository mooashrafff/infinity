import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation } from 'react-router-dom'
import { isAr } from '../lib/lang'
import { Loader } from './Loader'

// same page in the other language. A normal link: the page loads again with the other texts and direction
export function LangSwitch() {
  const { pathname, search, hash } = useLocation()
  const href = (isAr ? pathname : `/ar${pathname === '/' ? '' : pathname}`) + search + hash
  // the bus drives a moment, then the browser opens the other language; it stays on screen until that page is there
  const [leaving, setLeaving] = useState(false)
  useEffect(() => {
    if (!leaving) return
    const go = setTimeout(() => location.assign(href), 700)
    // the browser's back button can bring this page back exactly as it was left
    const back = (e) => e.persisted && setLeaving(false)
    addEventListener('pageshow', back)
    return () => { clearTimeout(go); removeEventListener('pageshow', back) }
  }, [leaving, href])
  const onClick = (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    e.preventDefault()
    setLeaving(true)
  }
  // both languages are always shown and the current one is filled; pressing anywhere goes to the other one
  return (
    <a className="iv-lang" onClick={onClick} dir="ltr" href={href} hrefLang={isAr ? 'en' : 'ar'} aria-label={isAr ? 'English' : 'عربي'} lang={isAr ? 'en' : 'ar'}>
      <span data-on={!isAr || undefined}>EN</span><span data-on={isAr || undefined}>عربي</span>
      {leaving && createPortal(<Loader stay />, document.body)}
    </a>
  )
}
