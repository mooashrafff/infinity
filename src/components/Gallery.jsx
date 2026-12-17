import { Headline } from './Headline'
import { photo } from '../lib/api'
import { useContent } from '../lib/content'

const shapes = ['tall', 'wide', 'tall', '', ''] // repeats every five photos

export function Gallery() {
  const c = useContent('gallery')
  if (c.hidden || !c.photos.length) return null
  return (
    <section className="iv-gallery" id="gallery">
      <Headline as="h2" size="l" className="iv-light">{c.title}<span className="iv-dot">.</span></Headline>
      <div className="iv-gallery__grid">
        {c.photos.map((p, i) => {
          const shape = shapes[i % shapes.length]
          return <img key={i} className={`iv-gallery__tile ${shape ? `iv-gallery__tile--${shape}` : ''}`} src={photo(p)} alt="" loading="lazy" />
        })}
      </div>
    </section>
  )
}
