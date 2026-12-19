import { Headline } from './Headline'
import { photo } from '../lib/api'
import { useContent } from '../lib/content'
import { tr } from '../lib/lang'

// tall, wide, tall, with two small ones under the wide one; repeats every five photos.
// When the small ones are missing, the last wide one (or the only small one) grows so there is no gap.
const shape = (i, total) => {
  const left = total - i
  if (i % 5 === 1) return left <= 2 ? 'big' : 'wide'
  if (i % 5 === 3) return left === 1 ? 'wide' : 'small'
  return i % 5 === 4 ? 'small' : 'tall'
}

export function Gallery() {
  const c = useContent('gallery')
  if (c.hidden || !c.photos.length) return null
  return (
    <section className="iv-gallery" id="gallery">
      <Headline as="h2" size="l" className="iv-light">{c.title}<span className="iv-dot">.</span></Headline>
      <div className="iv-gallery__grid">
        {c.photos.map((p, i) => <img key={i} className={`iv-gallery__tile iv-gallery__tile--${shape(i, c.photos.length)}`} src={photo(p)} alt={tr('{name}, photo {n}', { name: c.title, n: i + 1 })} loading="lazy" />)}
      </div>
    </section>
  )
}
