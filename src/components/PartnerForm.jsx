import { useState } from 'react'
import { Button } from './Button'
import { SentPopup } from './SentPopup'
import { useContent, waLink } from '../lib/content'
import { sendMail } from '../lib/mail'
import { tr } from '../lib/lang'

// Emails the answers to the team's inbox, nothing is stored. If that fails, the brand can send the same message on WhatsApp.
export function PartnerForm() {
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [link, setLink] = useState(null)
  const c = useContent('partners')
  const { whatsapp } = useContent('contact')

  async function onSubmit(e) {
    e.preventDefault()
    const form = e.currentTarget
    const m = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]))
    const details = [
      `${tr('Brand')}: ${m.brand}`,
      `${tr('Interested in')}: ${m.interest}`,
      ...(m.message ? [`${tr('Details')}: ${m.message}`] : []),
    ].join('\n')
    setLink(waLink(whatsapp, [tr('Hi Infinity Vibes! We would like to work with you.'), '', `${tr('Name')}: ${m.name}`, details].join('\n')))
    setStatus('sending')
    try {
      // the Partners label in Gmail looks for PARTNER REQUEST in the subject: don't change it
      await sendMail({ topic: `PARTNER REQUEST, ${m.brand}`, name: m.name, email: m.email, phone: m.phone, website: m.website, message: details })
      form.reset()
      setStatus('sent')
    } catch {
      setStatus('error') // what they wrote stays in the form
    }
  }

  return (
    <>
      <form className="iv-partners__form" onSubmit={onSubmit} aria-labelledby="partner-form-title">
        <h3 id="partner-form-title">{c.form}</h3>
        <label>{tr('Brand name')}<input name="brand" required maxLength={120} pattern=".*\S.*" title={tr('Enter your brand name')} autoComplete="organization" /></label>
        <label>{tr('Your name')}<input name="name" required maxLength={120} pattern=".*\S.*" title={tr('Enter your name')} autoComplete="name" /></label>
        <label>{tr('Your email')}<input name="email" type="email" required maxLength={254} autoComplete="email" /></label>
        <label>{tr('Phone')}<input name="phone" type="tel" required pattern="\+?[0-9 \(\)\-]{7,20}" title={tr('7 to 20 digits, optionally starting with +')} autoComplete="tel" /></label>
        <label className="iv-partners__wide">{tr('I want to')}
          <select name="interest">{c.interests.map((x) => <option key={x}>{x}</option>)}</select>
        </label>
        <label className="iv-partners__wide">{tr('Tell us more (optional)')}<textarea name="message" rows="3" maxLength={800} /></label>
        <input className="iv-contact__trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <div className="iv-partners__send iv-partners__wide">
          <Button type="submit" disabled={status === 'sending'}>{status === 'sending' ? tr('Sending...') : tr('Send message')}</Button>
          <p role="status">
            {status === 'error'
              ? <>{tr('The message was not sent. Try again, or')} <a href={link} target="_blank" rel="noreferrer">{tr('send it on WhatsApp')}</a>.</>
              : tr('Your message goes straight to our email. This website does not save it.')}
          </p>
        </div>
      </form>
      {status === 'sent' && <SentPopup onClose={() => setStatus('idle')} />}
    </>
  )
}
