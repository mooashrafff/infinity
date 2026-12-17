import { useState } from 'react'
import { Button } from './Button'
import { Popup } from './Popup'
import { MAIL_FORM } from '../data/links'
import { tr } from '../lib/lang'

const topics = ['Book a trip', 'Plan an event', 'Partnership', 'Something else']

// Sends the message to the team's inbox through a small script in their own Google account (docs/contact-form.gs). Nothing is stored.
// Until that script's link is in src/data/links.js, the button opens the visitor's email app with the message ready.
export function ContactForm({ title, email }) {
  const [status, setStatus] = useState('idle') // idle | sending | sent | opened | error
  const [mail, setMail] = useState(null)

  async function onSubmit(e) {
    e.preventDefault()
    const form = e.currentTarget
    const m = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]))
    const body = [`Name: ${m.name}`, `Email: ${m.email}`, ...(m.phone ? [`Phone: ${m.phone}`] : []), '', m.message].join('\n')
    const link = `mailto:${email}?subject=${encodeURIComponent(`${m.topic} - ${m.name}`)}&body=${encodeURIComponent(body)}`
    setMail(link)
    if (!MAIL_FORM) {
      location.href = link
      setStatus('opened')
      return
    }
    setStatus('sending')
    try {
      // sent as plain text on purpose: the script can't answer the extra check browsers do for json
      const res = await fetch(MAIL_FORM, { method: 'POST', body: JSON.stringify(m), signal: AbortSignal.timeout(20000) })
      if (!(await res.json()).ok) throw new Error('not sent')
      form.reset()
      setStatus('sent')
    } catch {
      setStatus('error') // what they wrote stays in the form
    }
  }

  return (
    <>
      <form className="iv-partners__form iv-contact__form" onSubmit={onSubmit} aria-labelledby="contact-form-title">
        <h2 id="contact-form-title">{title}</h2>
        <label>{tr('Your name')}<input name="name" required maxLength={120} pattern=".*\S.*" title={tr('Enter your name')} autoComplete="name" /></label>
        <label>{tr('Your email')}<input name="email" type="email" required maxLength={254} autoComplete="email" /></label>
        <label>{tr('Phone (optional)')}<input name="phone" type="tel" pattern="\+?[0-9 \(\)\-]{7,20}" title={tr('7 to 20 digits, optionally starting with +')} autoComplete="tel" /></label>
        <label>{tr('What is it about?')}<select name="topic">{topics.map((t) => <option key={t} value={t}>{tr(t)}</option>)}</select></label>
        <label className="iv-partners__wide">{tr('Your message')}<textarea name="message" rows="5" required minLength={5} maxLength={3000} /></label>
        <input className="iv-contact__trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <div className="iv-partners__send iv-partners__wide">
          <Button type="submit" disabled={status === 'sending'}>{status === 'sending' ? tr('Sending...') : tr('Send message')}</Button>
          <p role="status">
            {status === 'error' && <>{tr('The message was not sent. Try again, or')} <a href={mail}>{tr('send it from your email app')}</a>.</>}
            {status === 'opened' && <>{tr('Your email app should open with the message ready. Press send there.')} <a href={mail}>{tr('Open it again')}</a></>}
            {['idle', 'sending', 'sent'].includes(status) && (MAIL_FORM ? tr('Your message goes straight to our email. This website does not save it.') : tr('We open your email app with the message ready to send. This website does not save it.'))}
          </p>
        </div>
      </form>
      {status === 'sent' && (
        <Popup title="contact-sent-title" className="iv-contact__pop" onClose={() => setStatus('idle')}>
          <div className="iv-contact__sent">
            <span className="iv-trip__tick" aria-hidden="true" />
            <h2 id="contact-sent-title">{tr('Message sent')}</h2>
            <p>{tr('Your message was sent successfully. We will get back to you shortly.')}</p>
            <form method="dialog"><Button type="submit">{tr('Done')}</Button></form>
          </div>
        </Popup>
      )}
    </>
  )
}
