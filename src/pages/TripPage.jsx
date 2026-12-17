import { use, useEffect, useRef, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { Headline } from '../components/Headline'
import { Button } from '../components/Button'
import { CustomTrip } from '../components/CustomTrip'
import { Faq } from '../components/Faq'
import { TripPhotos } from '../components/TripPhotos'
import { createReservation, day, egp, month, tripsPromise } from '../lib/api'
import { setSeo } from '../lib/seo'
import { tr } from '../lib/lang'

// ponytail: shared placeholder photo until a trip sets `images` or `cover_image` in Supabase
const placeholder = '/imgs/about-sunset.jpg'

const steps = ['Choose Package', 'Guest Details', 'Reservation Ticket']
const months = (deps) => [...new Set(deps.map((d) => month(d.departs_on)))].join(' & ')

export default function TripPage() {
  const { slug } = useParams()
  const trip = use(tripsPromise()).find((d) => d.slug === slug)
  const [step, setStep] = useState(0)
  const [opt, setOpt] = useState(0)
  const [date, setDate] = useState(null) // null = first date of the chosen duration
  const [pkg, setPkg] = useState(0)
  const [count, setCount] = useState(1)
  const [guest, setGuest] = useState(null)
  const [ref, setRef] = useState(null)
  const pane = useRef(null)
  const prevStep = useRef(step)
  // move focus to the new step so keyboard and screen reader users land on it (not on first render)
  useEffect(() => {
    if (prevStep.current !== step) pane.current?.focus()
    prevStep.current = step
  }, [step])
  const sent = step === 2 // ponytail: ticket is final, earlier steps lock so a reservation can't be sent twice
  const [status, setStatus] = useState('idle') // idle | sending | error
  const [error, setError] = useState('')
  useEffect(() => {
    if (!trip) return
    const lengths = trip.options.map((x) => x.length).filter(Boolean).join(` ${tr('or')} `)
    setSeo({
      title: tr('{name} Trip from Cairo | Infinity Vibes', { name: trip.name }),
      description: tr('Join the Infinity Vibes group trip from Cairo to {name}. See dates and packages, and book your place online.', { name: lengths ? `${trip.name} (${lengths})` : trip.name }),
      path: `/destinations/${trip.slug}`,
    })
  }, [trip])
  if (!trip) return <Navigate to="/destinations" replace />

  const { options, packages } = trip
  const o = options[opt]
  const chosen = o?.departures.find((d) => d.id === date) ?? o?.departures[0]
  const p = packages[pkg]
  const total = p?.price == null ? null : p.price * count
  const bookable = Boolean(chosen && p)

  const paneProps = { ref: pane, tabIndex: -1, 'aria-label': tr(steps[step]) }

  async function onSubmit(e) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const g = { name: f.get('name'), phone: f.get('phone'), email: f.get('email') || null, notes: f.get('notes') || null }
    setGuest(g) // kept, so going back after an error doesn't empty the form
    setStatus('sending')
    try {
      setRef(await createReservation({ departure_id: chosen.id, package_id: p.id, travellers: count, ...g }))
      setStatus('idle')
      setStep(2)
    } catch (err) {
      setError(tr(err.message))
      setStatus('error')
    }
  }

  return (
    <>
      <section className="iv-trip">
        <div className="iv-trip__gallery">
          <TripPhotos key={trip.slug} name={trip.name} images={trip.images.length ? trip.images : [trip.image ?? placeholder]}>
            <Headline as="h1" size="xl" tone="white" kicker={tr('Trip to')}>{trip.name}<span className="iv-dot">.</span></Headline>
          </TripPhotos>
        </div>

        <div className="iv-trip__wizard">
          <ol className="iv-trip__steps">
            {steps.map((s, i) => (
              <li key={s} aria-current={i === step ? 'step' : undefined} data-done={i < step}>
                <button type="button" disabled={sent ? i < 2 : i === 2} onClick={() => setStep(i)}><span>{i + 1}</span>{tr(s)}</button>
              </li>
            ))}
          </ol>

          {step === 0 && (
            <div className="iv-trip__pane" role="group" {...paneProps}>
              <h3 id="trip-duration">{tr('1. Select duration')}</h3>
              <div className="iv-trip__opts" role="group" aria-labelledby="trip-duration">
                {options.map((x, i) => (
                  <button key={x.length} type="button" className="iv-trip__opt" aria-pressed={i === opt} onClick={() => setOpt(i)}>
                    <b>{x.length}</b><small>{x.departures.length ? tr('Available in {months}', { months: months(x.departures) }) : tr('No dates yet')}</small>
                  </button>
                ))}
              </div>

              <div className="iv-trip__meet">
                <b>{tr('Meeting Point:')}</b>
                <span>{trip.meeting ?? tr('Cairo pickup, details sent after booking')}</span>
              </div>

              <h3 id="trip-date">{tr('2. Select departure date')}</h3>
              <div className="iv-trip__dates" role="group" aria-labelledby="trip-date">
                {o?.departures.map((d) => (
                  <button key={d.id} type="button" aria-pressed={d.id === chosen.id} onClick={() => setDate(d.id)}>{day(d.departs_on)}</button>
                ))}
              </div>
              {!chosen && <p className="iv-trip__error">{tr('No upcoming departures right now, check back soon.')}</p>}

              <h3 id="trip-package">{tr('Select hotel / camp package')}</h3>
              <div className="iv-trip__pkgs" role="group" aria-labelledby="trip-package">
                {packages.map((x, i) => (
                  <button key={x.name} type="button" className="iv-trip__opt" aria-pressed={i === pkg} onClick={() => setPkg(i)}>
                    <span><b>{x.name}</b><small>{x.board}</small></span>
                    {x.price != null && <span className="iv-trip__price">{egp(x.price)}<small>{tr('per person')}</small></span>}
                  </button>
                ))}
              </div>

              <h3 id="trip-count">{tr('Number of travelers')}</h3>
              <div className="iv-trip__count" role="group" aria-labelledby="trip-count">
                <button type="button" aria-label={tr('Fewer travelers')} onClick={() => setCount((c) => Math.max(1, c - 1))}>-</button>
                <output>{count}</output>
                <button type="button" aria-label={tr('More travelers')} onClick={() => setCount((c) => Math.min(20, c + 1))}>+</button>
              </div>

              <div className="iv-trip__foot">
                <div><small>{tr('Total price')}</small><strong>{total != null ? egp(total) : tr('On request')}</strong></div>
                <Button variant="primary" disabled={!bookable} onClick={() => setStep(1)}>{tr('Continue')}</Button>
              </div>
            </div>
          )}

          {step === 1 && (
            <form className="iv-trip__pane iv-trip__form" onSubmit={onSubmit} {...paneProps}>
              {/* limits mirror the reservations table checks */}
              <label>{tr('Full name')}<input name="name" required minLength={2} maxLength={120} autoComplete="name" defaultValue={guest?.name} /></label>
              <label>{tr('Phone')}<input name="phone" type="tel" required pattern="\+?[0-9 \(\)\-]{7,20}" title={tr('7 to 20 digits, optionally starting with +')} autoComplete="tel" defaultValue={guest?.phone} /></label>
              <label>{tr('Email (optional)')}<input name="email" type="email" maxLength={254} autoComplete="email" defaultValue={guest?.email ?? ''} /></label>
              <label>{tr('Notes (optional)')}<textarea name="notes" rows="3" maxLength={1000} defaultValue={guest?.notes ?? ''} /></label>
              {status === 'error' && <p className="iv-trip__error" role="alert">{error}</p>}
              <div className="iv-trip__foot">
                <Button type="button" variant="outline" onClick={() => { setStatus('idle'); setStep(0) }}>{tr('Back')}</Button>
                <Button type="submit" variant="primary" disabled={status === 'sending'}>{status === 'sending' ? tr('Sending...') : tr('Reserve')}</Button>
              </div>
            </form>
          )}

          {step === 2 && (
            <div className="iv-trip__pane iv-trip__done" role="status" {...paneProps}>
              <span className="iv-trip__tick" aria-hidden="true" />
              <h2>{tr('Request received')}<span className="iv-dot">.</span></h2>
              <dl className="iv-trip__ticket">
                <dt>{tr('Reference')}</dt><dd>{ref.slice(0, 8).toUpperCase()}</dd>
                <dt>{tr('Trip')}</dt><dd>{trip.name}{tr(',')}{' '}{o.length}</dd>
                <dt>{tr('Departure')}</dt><dd>{day(chosen.departs_on)}</dd>
                {trip.meeting && <><dt>{tr('Meeting point')}</dt><dd>{trip.meeting}</dd></>}
                <dt>{tr('Package')}</dt><dd>{p.name}</dd>
                <dt>{tr('Travelers')}</dt><dd>{count}</dd>
                <dt>{tr('Guest')}</dt><dd>{guest.name}{tr(',')}{' '}<bdi dir="ltr">{guest.phone}</bdi></dd>
                {total != null && <><dt>{tr('Total')}</dt><dd>{egp(total)}</dd></>}
              </dl>
              <p>{tr('Thanks! We will contact you shortly to confirm your spot.')}</p>
              <Button href="/destinations" variant="outline">{tr('See more destinations')}</Button>
            </div>
          )}
        </div>

        <div className="iv-trip__info">
          {trip.description && <p className="body-l iv-trip__about">{trip.description}</p>}
          <h2 className="iv-trip__sub">{tr('Program Inclusions')}</h2>
          <ul className="iv-trip__list">
            {trip.inclusions.map((x) => <li key={x}>{x}</li>)}
          </ul>
          {trip.extras.length > 0 && (
            <div className="iv-trip__extras">
              <h2 className="iv-trip__sub">{tr('Not included / extra cost')}</h2>
              <ul>{trip.extras.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          )}
        </div>
      </section>
      <CustomTrip destination={trip.name} />
      <Faq topic="Trips" />
    </>
  )
}
