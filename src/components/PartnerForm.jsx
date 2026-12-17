import { useState } from 'react'
import { Button } from './Button'
import { useContent, waLink } from '../lib/content'
import { tr } from '../lib/lang'

// Nothing is stored: the answers become a WhatsApp message that the brand sends from their own phone.
export function PartnerForm() {
  const [link, setLink] = useState(null)
  const c = useContent('partners')
  const { whatsapp } = useContent('contact')

  function onSubmit(e) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const get = (k) => f.get(k).trim()
    const url = waLink(whatsapp, [
      tr('Hi Infinity Vibes! We would like to work with you.'),
      '',
      `${tr('Brand')}: ${get('brand')}`,
      `${tr('Name')}: ${get('name')}`,
      `${tr('Interested in')}: ${get('interest')}`,
      ...(get('message') ? [`${tr('Details')}: ${get('message')}`] : []),
    ].join('\n'))
    setLink(url)
    window.open(url, '_blank', 'noopener')
  }

  return (
    <form className="iv-partners__form" onSubmit={onSubmit} onChange={() => setLink(null)} aria-labelledby="partner-form-title">
      <h3 id="partner-form-title">{c.form}</h3>
      <label>{tr('Brand name')}<input name="brand" required maxLength={120} pattern=".*\S.*" title={tr('Enter your brand name')} autoComplete="organization" /></label>
      <label>{tr('Your name')}<input name="name" required maxLength={120} pattern=".*\S.*" title={tr('Enter your name')} autoComplete="name" /></label>
      <label className="iv-partners__wide">{tr('I want to')}
        <select name="interest">{c.interests.map((x) => <option key={x}>{x}</option>)}</select>
      </label>
      <label className="iv-partners__wide">{tr('Tell us more (optional)')}<textarea name="message" rows="3" maxLength={800} /></label>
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
