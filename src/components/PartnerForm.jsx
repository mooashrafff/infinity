import { useState } from 'react'
import { Button } from './Button'
import { useContent, waLink } from '../lib/content'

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
      'Hi Infinity Vibes! We would like to work with you.',
      '',
      `Brand: ${get('brand')}`,
      `Name: ${get('name')}`,
      `Interested in: ${get('interest')}`,
      ...(get('message') ? [`Details: ${get('message')}`] : []),
    ].join('\n'))
    setLink(url)
    window.open(url, '_blank', 'noopener')
  }

  return (
    <form className="iv-partners__form" onSubmit={onSubmit} onChange={() => setLink(null)} aria-labelledby="partner-form-title">
      <h3 id="partner-form-title">{c.form}</h3>
      <label>Brand name<input name="brand" required maxLength={120} pattern=".*\S.*" title="Enter your brand name" autoComplete="organization" /></label>
      <label>Your name<input name="name" required maxLength={120} pattern=".*\S.*" title="Enter your name" autoComplete="name" /></label>
      <label className="iv-partners__wide">I want to
        <select name="interest">{c.interests.map((x) => <option key={x}>{x}</option>)}</select>
      </label>
      <label className="iv-partners__wide">Tell us more (optional)<textarea name="message" rows="3" maxLength={800} /></label>
      <div className="iv-partners__send iv-partners__wide">
        <Button type="submit">Continue on WhatsApp</Button>
        <p role="status">
          {link
            ? <>Your message is ready. Press send in WhatsApp to reach us. Didn&apos;t open? <a href={link} target="_blank" rel="noreferrer">Open WhatsApp</a></>
            : 'We open WhatsApp with your message ready to send. This form does not save your details.'}
        </p>
      </div>
    </form>
  )
}
