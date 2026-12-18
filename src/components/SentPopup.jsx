import { Button } from './Button'
import { Popup } from './Popup'
import { tr } from '../lib/lang'

export function SentPopup({ onClose }) {
  return (
    <Popup title="sent-title" className="iv-contact__pop" onClose={onClose}>
      <div className="iv-contact__sent">
        <span className="iv-trip__tick" aria-hidden="true" />
        <h2 id="sent-title">{tr('Message sent')}</h2>
        <p>{tr('Your message was sent successfully. We will get back to you shortly.')}</p>
        <form method="dialog"><Button type="submit">{tr('Done')}</Button></form>
      </div>
    </Popup>
  )
}
