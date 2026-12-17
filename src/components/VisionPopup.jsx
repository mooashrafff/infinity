import { useEffect, useState } from 'react'
import { Headline } from './Headline'
import { Button } from './Button'
import { Popup } from './Popup'
import { useContent } from '../lib/content'

const KEY = 'iv-vision-seen'
// storage can be blocked by the browser: then it simply shows again on the next page load
const seen = () => { try { return sessionStorage.getItem(KEY) } catch { return null } }
const remember = () => { try { sessionStorage.setItem(KEY, '1') } catch { /* blocked */ } }

// Opens on the first real scroll of the home page, once per visit (browser tab)
export function VisionPopup() {
  const c = useContent('vision')
  const { hidden, button } = useContent('vision_popup')
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (hidden || seen()) return
    const onScroll = () => {
      if (window.scrollY < 120 || location.hash) return // a #link scrolls on its own: don't interrupt it
      window.removeEventListener('scroll', onScroll)
      if (document.querySelector('dialog[open]')) return
      remember()
      setOpen(true)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [hidden])

  if (!open) return null
  return (
    <Popup title="vision-popup-title" className="iv-visionpop" onClose={() => setOpen(false)}>
      <div className="iv-visionpop__top">
        <Headline as="h2" size="m" tone="white" kicker={c.kicker}><span id="vision-popup-title">{c.title}</span><span className="iv-dot">.</span></Headline>
        <p>{c.text1}</p>
        <div className="iv-visionpop__lines">
          {c.items.map(({ start, end }, i) => <p key={i}>{start} <strong>{end}</strong></p>)}
        </div>
        <p>{c.text2}</p>
      </div>
      <div className="iv-visionpop__close">
        <Headline as="p" size="s" kicker={c.close1}>{c.close2}</Headline>
        <form method="dialog"><Button type="submit">{button}</Button></form>
      </div>
    </Popup>
  )
}
