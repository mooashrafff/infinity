import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { Button } from './Button'
import { PayBox } from './PayBox'
import { createReservation, day, egp } from '../lib/api'
import { useContent } from '../lib/content'
import { MAIL_FORM } from '../data/links'
import { tr } from '../lib/lang'
import { track } from '../lib/track'

// Emails the booking to the team's inbox, the same way as the contact form. The booking itself is already saved, so a problem here is
// never shown to the guest. keepalive: it is still sent when the guest closes the page right away
function emailTeam({ trip, length, departure, pack, count, total }, ref, guest, inbox) {
  if (!MAIL_FORM) return
  const message = [
    `Trip: ${trip.name}, ${length}`, `Date: ${departure.departs_on}`, `Package: ${pack.name}`, `Travellers: ${count}`,
    `Total: ${total != null ? `${total.toLocaleString('en-US')} EGP` : 'On request'}`, `Reference: ${ref}`, '',
    ...(guest.email ? [] : ['The guest left no email: call or WhatsApp the phone number above.', '']),
    `Notes: ${guest.notes || '-'}`, '', `See it in the admin page: ${location.origin}/admin`,
  ].join('\n')
  const mail = { topic: `NEW BOOKING, ${trip.name}`, name: guest.name, email: guest.email || inbox || 'info@infinityvibes.net', phone: guest.phone, message }
  fetch(MAIL_FORM, { method: 'POST', body: JSON.stringify(mail), keepalive: true }).catch(() => {})
}

export function Counter({ count, setCount }) {
  return (
    <div className="iv-trip__count" role="group" aria-label={tr('Number of travelers')}>
      <button type="button" aria-label={tr('Fewer travelers')} disabled={count <= 1} onClick={() => setCount((c) => Math.max(1, c - 1))}>-</button>
      <output>{count}</output>
      <button type="button" aria-label={tr('More travelers')} disabled={count >= 20} onClick={() => setCount((c) => Math.min(20, c + 1))}>+</button>
    </div>
  )
}

// The booking panel of a trip page: order, guest details, payment. It comes from the left in English and the right in Arabic.
// It stays in the page while closed, so closing it doesn't lose what the guest typed.
// order: { trip, image, length, departure, pack, count, total }. booked: the same order plus { ref, name, phone }, once it is sent
export function Checkout({ open, onClose, order, setCount, booked, onBooked }) {
  const { link, address } = useContent('payment')
  const { email: inbox } = useContent('contact')
  const dialog = useRef(null)
  const heading = useRef(null)
  const outside = useRef(false) // the press must start outside too, so selecting text never closes the panel
  const [status, setStatus] = useState('idle') // idle | sending | error
  const [error, setError] = useState('')
  useEffect(() => {
    if (open && !dialog.current.open) dialog.current.showModal()
    if (!open) dialog.current.close()
  }, [open])
  // keyboard and screen reader users land on the new step
  useEffect(() => { if (booked) { heading.current.focus(); dialog.current.scrollTop = 0 } }, [booked])

  const pays = order.total != null && Boolean(link || address)
  const steps = ['Guest Details', pays ? 'Payment' : 'Reservation Ticket']
  const at = booked ? 1 : 0

  async function onSubmit(e) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const guest = { name: f.get('name'), phone: f.get('phone'), email: f.get('email') || null, notes: f.get('notes') || null }
    setStatus('sending')
    try {
      const id = await createReservation({ departure_id: order.departure.id, package_id: order.pack.id, travellers: order.count, ...guest })
      const ref = id.slice(0, 8).toUpperCase()
      emailTeam(order, ref, guest, inbox)
      track('booking_sent', { trip: order.trip.slug, duration: order.length, travellers: order.count, ...(order.total != null && { value: order.total, currency: 'EGP' }) })
      setStatus('idle')
      onBooked({ ...order, ref, name: guest.name, phone: guest.phone })
    } catch (err) {
      setError(tr(err.message))
      setStatus('error')
    }
  }

  return (
    <dialog ref={dialog} className="iv-check" aria-labelledby="checkout-title"
      onCancel={(e) => { e.preventDefault(); onClose() }} // Escape
      onClose={() => !dialog.current.open && onClose()} // the browser closed it by itself. Comes late, so it must not touch a panel opened again
      onMouseDown={(e) => { outside.current = e.target === dialog.current }}
      onClick={(e) => { if (outside.current && e.target === dialog.current) onClose() }}>
      <div className="iv-check__in">
        <header className="iv-check__head">
          <h2 id="checkout-title">{tr('Your booking')}</h2>
          <button type="button" aria-label={tr('Close')} onClick={onClose}><X size={22} aria-hidden="true" /></button>
        </header>
        <ol className="iv-trip__steps">
          {steps.map((s, i) => <li key={s} aria-current={i === at ? 'step' : undefined} data-done={i < at}><span>{i + 1}</span>{tr(s)}</li>)}
        </ol>

        {booked ? (
          <div className="iv-trip__pane iv-trip__done">
            <div className="iv-check__ok"><span className="iv-trip__tick" aria-hidden="true" />
              <h3 ref={heading} tabIndex={-1}>{tr('Request received')}<span className="iv-dot">.</span></h3>
            </div>
            <PayBox total={booked.total} code={booked.ref} trip={`${booked.trip.name}, ${booked.length}, ${day(booked.departure.departs_on)}`} name={booked.name} />
            <dl className="iv-trip__ticket">
              <dt>{tr('Reference')}</dt><dd>{booked.ref}</dd>
              <dt>{tr('Trip')}</dt><dd>{booked.trip.name}{tr(',')}{' '}{booked.length}</dd>
              <dt>{tr('Departure')}</dt><dd>{day(booked.departure.departs_on)}</dd>
              {booked.trip.meeting && <><dt>{tr('Meeting point')}</dt><dd>{booked.trip.meeting}</dd></>}
              <dt>{tr('Package')}</dt><dd>{booked.pack.name}</dd>
              <dt>{tr('Travelers')}</dt><dd>{booked.count}</dd>
              <dt>{tr('Guest')}</dt><dd>{booked.name}{tr(',')}{' '}<bdi dir="ltr">{booked.phone}</bdi></dd>
              {booked.total != null && <><dt>{tr('Total')}</dt><dd>{egp(booked.total)}</dd></>}
            </dl>
            <p>{tr('Thanks! We will contact you shortly to confirm your spot.')}</p>
          </div>
        ) : (
          <>
            <section className="iv-check__order" aria-label={tr('Your booking')}>
              <img src={order.image} alt={tr('Infinity Vibes trip to {name}', { name: order.trip.name })} />
              <div>
                <b>{order.trip.name}</b>
                <span>{order.length}{order.departure && <>{tr(',')}{' '}{day(order.departure.departs_on)}</>}</span>
                <span>{order.pack?.name}{order.pack?.price != null && <>{tr(',')}{' '}{egp(order.pack.price)} {tr('per person')}</>}</span>
              </div>
              <div className="iv-check__who"><span>{tr('Number of travelers')}</span><Counter count={order.count} setCount={setCount} /></div>
            </section>
            <form className="iv-trip__form iv-check__form" onSubmit={onSubmit}>
              {/* limits mirror the reservations table checks */}
              <label>{tr('Full name')}<input name="name" required minLength={2} maxLength={120} autoComplete="name" /></label>
              <label>{tr('Phone')}<input name="phone" type="tel" required pattern="\+?[0-9 \(\)\-]{7,20}" title={tr('7 to 20 digits, optionally starting with +')} autoComplete="tel" /></label>
              <label>{tr('Email (optional)')}<input name="email" type="email" maxLength={254} autoComplete="email" /></label>
              <label>{tr('Notes (optional)')}<textarea name="notes" rows="2" maxLength={1000} /></label>
              <div className="iv-check__foot">
                {status === 'error' && <p className="iv-trip__error" role="alert">{error}</p>}
                <div><small>{tr('Total price')}</small><strong>{order.total != null ? egp(order.total) : tr('On request')}</strong></div>
                <Button type="submit" disabled={status === 'sending' || !order.departure}>{tr(status === 'sending' ? 'Sending...' : pays ? 'Continue to payment' : 'Reserve')}</Button>
              </div>
            </form>
          </>
        )}
      </div>
    </dialog>
  )
}
