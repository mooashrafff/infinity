import { Headline } from './Headline'
import { Button } from './Button'
import { Lines } from './Lines'
import { photo } from '../lib/api'
import { useContent } from '../lib/content'
import { tr } from '../lib/lang'

// Layers: photo (z0) < headline (z1) < cutout (z2) < sub/buttons (z3).
// `image` / `cutout` = { desktop, mobile } urls. cutout = same photo, background removed (transparent PNG, same framing) so the headline sits behind the subject.
// ponytail: flat blue + spark until photos exist
export function Hero(builtIn) {
  const c = useContent('hero')
  // a photo chosen in the admin has no cut-out, so the headline simply sits on top of it
  const image = c.photo ? { desktop: photo(c.photo), mobile: photo(c.photo) } : builtIn.image
  const cutout = c.photo ? null : builtIn.cutout
  return (
    <section className={`iv-hero${image ? " iv-hero--photo" : ""}`} style={image ? { '--hero-d': `url(${image.desktop})`, '--hero-m': `url(${image.mobile})` } : undefined}>
      {!image && (
        <svg className="iv-hero__spark" viewBox="0 0 100 100" aria-hidden="true">
          <path d="M50 0C54 32 68 46 100 50C68 54 54 68 50 100C46 68 32 54 0 50C32 46 46 32 50 0Z" />
        </svg>
      )}
      <Headline size="xl" tone="white" className="iv-hero__title"><Lines text={c.title} /></Headline>
      {cutout && (
        <picture>
          <source media="(max-width: 640px)" srcSet={cutout.mobile} />
          <img className="iv-hero__cutout" src={cutout.desktop} alt="" />
        </picture>
      )}
      <div className="iv-hero__content">
        <p className="body-l iv-hero__sub">
          {c.text}
        </p>
        <div className="iv-hero__actions">
          <Button variant="highlight" href="/destinations">{tr('Book a trip')}</Button>
          <Button variant="outline" href="#how-it-works" className="iv-btn--on-blue">{tr('How it works')}</Button>
        </div>
      </div>
    </section>
  )
}
