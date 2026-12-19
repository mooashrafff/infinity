import { MAIL_FORM } from '../data/links'
import { track } from './track'

// Emails { name, email, phone, topic, message } to the team through the script in their own Google account (docs/contact-form.gs).
// Nothing is stored. Throws when it was not sent.
export async function sendMail(m) {
  // sent as plain text on purpose: the script can't answer the extra check browsers do for json
  const res = await fetch(MAIL_FORM, { method: 'POST', body: JSON.stringify(m), signal: AbortSignal.timeout(20000) })
  if (!(await res.json()).ok) throw new Error('not sent')
  track('message_sent')
}
