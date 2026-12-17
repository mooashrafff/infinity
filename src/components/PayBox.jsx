import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Button } from './Button'
import { egp } from '../lib/api'
import { useContent, waLink } from '../lib/content'
import { tr } from '../lib/lang'

// Payment by InstaPay transfer, set in /admin under Whole site. InstaPay can't tell the site that money arrived, so the guest
// sends the screenshot on WhatsApp and the team marks the booking as paid in the admin page.
export function PayBox({ total, code, trip, name }) {
  const { link, address, deposit } = useContent('payment')
  const { whatsapp } = useContent('contact')
  const [copied, setCopied] = useState(false)
  if (total == null || !(link || address)) return null
  const part = deposit > 0 && deposit < 100
  const due = part ? Math.ceil(total * deposit / 100) : total
  return (
    <section className="iv-pay">
      <h3>{tr('Pay with')} <img src="/imgs/instapay.png" alt="InstaPay" width="324" height="204" /></h3>
      <p className="iv-pay__due"><small>{part ? tr('Deposit to pay now ({n}%)', { n: deposit }) : tr('Amount to pay')}</small><strong>{egp(due)}</strong></p>
      {part && <p>{tr('The rest is {amount}, paid later.', { amount: egp(total - due) })}</p>}
      <ol>
        <li>{tr('Send the exact amount by InstaPay.')}</li>
        <li>{tr('Send us the screenshot on WhatsApp.')}</li>
        <li>{tr('We check it and confirm your place.')}</li>
      </ol>
      {address && (
        <p className="iv-pay__to"><span>{tr('InstaPay address')}</span><bdi dir="ltr">{address}</bdi>
          <button type="button" onClick={() => navigator.clipboard.writeText(address).then(() => setCopied(true), () => {})}>
            {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}<span aria-live="polite">{tr(copied ? 'Copied' : 'Copy')}</span>
          </button>
        </p>
      )}
      <div className="iv-pay__go">
        {link && <Button href={link} target="_blank" rel="noreferrer">{tr('Open InstaPay')}</Button>}
        <Button variant="outline" target="_blank" rel="noreferrer" href={waLink(whatsapp, [
          tr('Hi Infinity Vibes! I sent my InstaPay payment. The screenshot is attached.'),
          `${tr('Reference')}: ${code}`, `${tr('Trip')}: ${trip}`, `${tr('Guest')}: ${name}`, `${tr('Amount')}: ${egp(due)}`,
        ].join('\n'))}>{tr('Send the screenshot')}</Button>
      </div>
    </section>
  )
}
