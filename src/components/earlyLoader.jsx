import { createRoot } from 'react-dom/client'
import { Loader } from './Loader'
import { isAr } from '../lib/lang'

// The page shows its text before the app has started (main.jsx). Until then a link is a plain link, so the bus is put on screen
// here: language button and links to other pages. -> stop(), for when the app takes over
export function earlyLoader() {
  let leaving = false
  const onClick = (e) => {
    const a = e.target.closest?.('a[href]')
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || (a.target && a.target !== '_self') || a.hasAttribute('download')) return
    const to = new URL(a.href, location.href)
    if (to.origin !== location.origin || (to.pathname === location.pathname && to.search === location.search)) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    e.preventDefault()
    if (leaving) return
    leaving = true
    const box = document.body.appendChild(document.createElement('div'))
    const root = createRoot(box)
    // the Arabic texts may not be here yet
    root.render(<Loader stay text={isAr ? 'في الطريق...' : 'On our way...'} />)
    setTimeout(() => location.assign(to.href), 700)
    // the browser's back button can bring this page back exactly as it was left
    addEventListener('pageshow', (p) => { if (p.persisted) { root.unmount(); box.remove(); leaving = false } })
  }
  document.addEventListener('click', onClick)
  return () => document.removeEventListener('click', onClick)
}
