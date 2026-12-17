// The picture of our marketing service when it has no photo of its own: people and products cut out of
// real photos from our events, like stickers (public/imgs/marketing/sticker-*.webp)
export function BrandCollage({ className = '' }) {
  return (
    <span className={`iv-collage ${className}`}>
      <svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 0C54 32 68 46 100 50C68 54 54 68 50 100C46 68 32 54 0 50C32 46 46 32 50 0Z" /></svg>
      {['winner', 'gift', 'prizes'].map((name) => <img key={name} className={`iv-collage__${name}`} src={`/imgs/marketing/sticker-${name}.webp`} alt="" loading="lazy" />)}
    </span>
  )
}
