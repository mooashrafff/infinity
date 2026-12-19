import { useRef, useState } from 'react'
import { isAr, tr } from '../lib/lang'

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// the big photo on a trip page: swipe, arrows or thumbnails. `children` (the trip title) sits on the first photo only
export function TripPhotos({ name, images, children }) {
  const track = useRef(null)
  const [at, setAt] = useState(0)
  const go = (i) => track.current.scrollTo({ left: (isAr ? -i : i) * track.current.clientWidth, behavior: still() ? 'auto' : 'smooth' })
  const onScroll = (e) => setAt(Math.round(Math.abs(e.currentTarget.scrollLeft) / e.currentTarget.clientWidth))
  const many = images.length > 1

  return (
    <div className="iv-trip__photos" role="group" aria-label={tr('Photos of {name}', { name })}>
      <div className="iv-trip__poster">
        <div className="iv-trip__track" ref={track} onScroll={onScroll}>
          {images.map((src, i) => (
            <div key={src} className="iv-trip__slide">
              <img src={src} alt={i ? tr('Infinity Vibes trip to {name}, photo {n}', { name, n: i + 1 }) : tr('Infinity Vibes trip to {name}', { name })} loading={i ? 'lazy' : undefined} />
              {i === 0 && children}
            </div>
          ))}
        </div>
        {many && at > 0 && <button type="button" className="iv-trip__arrow" aria-label={tr('Previous photo')} onClick={() => go(at - 1)}>‹</button>}
        {many && at < images.length - 1 && <button type="button" className="iv-trip__arrow iv-trip__arrow--next" aria-label={tr('Next photo')} onClick={() => go(at + 1)}>›</button>}
      </div>
      {many && (
        <div className="iv-trip__thumbs">
          {images.map((src, i) => (
            <button key={src} type="button" aria-label={tr('Show photo {n}', { n: i + 1 })} aria-current={i === at ? 'true' : undefined} onClick={() => go(i)}><img src={src} alt={tr('Infinity Vibes trip to {name}, photo {n}', { name, n: i + 1 })} loading="lazy" /></button>
          ))}
        </div>
      )}
    </div>
  )
}
