import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { tr } from '../lib/lang'

// native <dialog>: Escape, focus trap and returning focus to the clicked button come with it. `title` = id of the heading inside
export function Popup({ title, onClose, className = '', children }) {
  const ref = useRef(null)
  const outside = useRef(false) // the press must start outside too, so selecting text in a form never closes it
  useEffect(() => {
    const el = ref.current
    if (!el.open) el.showModal()
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])
  return (
    <dialog ref={ref} className={`iv-evpop ${className}`} aria-labelledby={title} onClose={onClose} 
      onMouseDown={(e) => { outside.current = e.target === ref.current }}
      onClick={(e) => { if (outside.current && e.target === ref.current) ref.current.close() }}>
      <div className="iv-evpop__body">
        <button type="button" className="iv-evpop__close" aria-label={tr('Close')} onClick={() => ref.current.close()}><X size={22} strokeWidth={2.25} /></button>
        {children}
      </div>
    </dialog>
  )
}
