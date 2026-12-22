import { use, useState } from 'react'
import { Headline } from './Headline'
import { Button } from './Button'
import { Popup } from './Popup'
import { egp, tripsPromise } from '../lib/api'
import { useContent, waLink } from '../lib/content'
import { locale, tr } from '../lib/lang'
import { track } from '../lib/track'

// destination: filled in already on a trip page
export function CustomTrip({ destination }) {
  const c = useContent('custom_trip')
  const [open, setOpen] = useState(false)
  if (c.hidden) return null
  return (
    <section className="iv-custom" aria-label={c.title}>
      <svg className="iv-custom__star" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 0C54 32 68 46 100 50C68 54 54 68 50 100C46 68 32 54 0 50C32 46 46 32 50 0Z" /></svg>
      <div>
        <Headline as="h2" size="l">{c.title}<span className="iv-dot">.</span></Headline>
        <p className="body-l">{c.text}</p>
      </div>
      <Button onClick={() => setOpen(true)} aria-haspopup="dialog">{c.button}</Button>
      {open && <Popup title="custom-trip-title" onClose={() => setOpen(false)}><Form title={c.title} destination={destination} /></Popup>}
    </section>
  )
}

// Nothing is stored: the answers become a WhatsApp message that the guest sends from their own phone.
function Form({ title, destination }) {
  const trips = use(tripsPromise())
  const { whatsapp } = useContent('contact')
  const [link, setLink] = useState(null)
  const now = new Date()
  const today = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)

  function onSubmit(e) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const get = (k) => f.get(k).trim()
    const date = get('date') && new Date(`${get('date')}T00:00`).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' })
    const url = waLink(whatsapp, [
      tr('Hi Infinity Vibes! I would like to customize a trip.'),
      '',
      ...[
        ['Name', get('name')], ['Phone', get('phone')], ['Destination', get('destination')], ['Date', date], ['Travellers', get('travellers')],
        ['Budget per person', get('budget') && egp(Number(get('budget')))], ['Special requests', get('requests')],
      ].filter(([, v]) => v).map(([k, v]) => `${tr(k)}: ${v}`),
    ].join('\n'))
    setLink(url)
    window.open(url, '_blank', 'noopener')
    track('custom_trip')
  }

  return (
    <form className="iv-partners__form iv-custom__form" onSubmit={onSubmit} onChange={() => setLink(null)}>
      <h2 id="custom-trip-title">{title}</h2>
      <label>{tr('Name')}<input name="name" required maxLength={120} pattern=".*\S.*" title={tr('Enter your name')} autoComplete="name" /></label>
      <label>{tr('Phone')}<input name="phone" type="tel" required pattern="\+?[0-9 \(\)\-]{7,20}" title={tr('7 to 20 digits, optionally starting with +')} autoComplete="tel" /></label>
      <label>{tr('Destination')}<input name="destination" required maxLength={120} pattern=".*\S.*" title={tr('Where do you want to go?')} list="custom-trip-places" defaultValue={destination} /></label>
      <datalist id="custom-trip-places">{trips.map((t) => <option key={t.slug} value={t.name} />)}</datalist>
      <label>{tr('Number of travellers')}<input name="travellers" type="number" inputMode="numeric" required min="1" max="500" /></label>
      <label>{tr('Preferred date (optional)')}<input name="date" type="date" min={today} /></label>
      <label>{tr('Budget per person, EGP (optional)')}<input name="budget" type="number" inputMode="numeric" min="1" /></label>
      <label className="iv-partners__wide">{tr('Special requests (optional)')}<textarea name="requests" rows="3" maxLength={800} /></label>
      <div className="iv-partners__send iv-partners__wide">
        <Button type="submit">{tr('Continue on WhatsApp')}</Button>
        <p role="status">
          {link
            ? <>{tr("Your message is ready. Press send in WhatsApp to reach us. Didn't open?")} <a href={link} target="_blank" rel="noreferrer">{tr('Open WhatsApp')}</a></>
            : tr('We open WhatsApp with your message ready to send. This form does not save your details.')}
        </p>
      </div>
    </form>
  )
}
