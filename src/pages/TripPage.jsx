import { use, useEffect, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { ArrowUpRight, CalendarDays, Clock, FileText, Images, MapPin, Wallet } from 'lucide-react'
import { Headline } from '../components/Headline'
import { Button } from '../components/Button'
import { CustomTrip } from '../components/CustomTrip'
import { Checkout, Counter } from '../components/Checkout'
import { Faq } from '../components/Faq'
import { TripPhotos } from '../components/TripPhotos'
import { dates, day, egp, month, seatsPromise, statusText, tripsPromise } from '../lib/api'
import { tripHead } from '../lib/head'
import { useContent } from '../lib/content'
import { setSeo } from '../lib/seo'
import { isAr, tr } from '../lib/lang'
import { track } from '../lib/track'

// phones: always at the bottom of the screen. Leads to the choices first, and once they are on screen it shows the total and continues
function ReserveBar({ price, status, total, bookable, next, onContinue }) {
  const [choosing, setChoosing] = useState(false)
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setChoosing(e.isIntersecting || e.boundingClientRect.top < 0), { rootMargin: '0px 0px -40% 0px' })
    seen.observe(document.getElementById('book'))
    return () => seen.disconnect()
  }, [])
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  return (
    <div className="iv-trip__bar">
      <div><small>{tr(choosing ? 'Total price' : 'Price from')}</small><strong>{choosing ? total : price}</strong></div>
      {choosing
        ? <Button key="go" disabled={!bookable} aria-haspopup="dialog" onClick={onContinue}>{next}</Button>
        : <Button key="see" onClick={() => document.getElementById('book').scrollIntoView({ behavior: still() ? 'auto' : 'smooth' })}>{tr(status === 'full' ? 'See dates' : 'Reserve your spot')}</Button>}
    </div>
  )
}

// ponytail: shared placeholder photo until a trip sets `images` or `cover_image` in Supabase
const placeholder = '/imgs/about-sunset.jpg'

const months = (deps) => [...new Set(deps.map((d) => month(d.departs_on)))].join(' & ')

export default function TripPage() {
  const { slug } = useParams()
  const trip = use(tripsPromise()).find((d) => d.slug === slug)
  const seats = use(seatsPromise())
  const links = useContent('trip_links')
  const [picked, setOpt] = useState(null) // null = the first duration that still has places
  const [date, setDate] = useState(null) // null = first date of the chosen duration
  const [pkg, setPkg] = useState(0)
  const [count, setCount] = useState(1)
  const [open, setOpen] = useState(false) // the checkout panel
  const [booked, setBooked] = useState(null) // final once sent: the choices go away, so it can't be sent twice
  useEffect(() => {
    if (trip) setSeo(tripHead({ trip: trip.row, seats, t: tr, database: import.meta.env.VITE_SUPABASE_URL, lang: isAr ? 'ar' : 'en' }))
  }, [trip, seats])
  if (!trip) return <Navigate to="/trips" replace />

  const { options } = trip
  const opt = picked ?? Math.max(0, options.findIndex((x) => x.packages.length && x.departures.some((d) => d.left !== 0)))
  const o = options[opt]
  const packages = o?.packages ?? []
  const chosen = o?.departures.find((d) => d.id === date) ?? o?.departures.find((d) => d.left !== 0)
  const p = packages[pkg]
  const drive = [
    ['Trip program', tr('See the plan day by day'), FileText, links[o?.id]],
    ['Hotel photos', p?.name, Images, links[p?.id]],
  ].filter(([, , , href]) => href)
  const total = p?.price == null ? null : p.price * count
  const sum = total != null ? egp(total) : tr('On request')
  const bookable = Boolean(chosen && p)
  const gone = (x) => x.departures.length > 0 && x.departures.every((d) => d.left === 0)
  const next = tr(trip.status === 'full' || (o && gone(o)) ? 'Sold out' : 'Continue')
  const all = [...new Set(options.flatMap((x) => x.departures.map((d) => d.departs_on)))].sort()
  const prices = trip.packages.map((x) => x.price).filter((x) => x != null)
  const price = prices.length ? egp(Math.min(...prices)) : tr('On request')
  const facts = [
    [CalendarDays, 'Dates', all.length ? `${dates(all.slice(0, 3))}${all.length > 3 ? ` +${all.length - 3}` : ''}` : tr('New dates coming soon')],
    [Clock, 'Duration', trip.lengths],
    [MapPin, 'Meeting point', trip.meeting ?? tr('Cairo pickup, details sent after booking')],
    [Wallet, 'Price from', price],
  ].filter(([, , value]) => value)

  // the questions people type in Google or ask an assistant, answered from the trip's own dates and prices
  const name = trip.name
  const single = new Set(prices).size === 1
  const free = [...new Set(options.flatMap((x) => x.departures.filter((d) => d.left !== 0).map((d) => d.departs_on)))].sort()
  const intro = prices.length > 0 && trip.lengths && tr(single ? 'The Infinity Vibes {name} trip is a group trip from Cairo: {length}, for {price} per person.' : 'The Infinity Vibes {name} trip is a group trip from Cairo: {length}, from {price} per person.', { name, length: trip.lengths, price })
  const questions = [
    prices.length > 0 && { q: tr('How much is the {name} trip from Cairo?', { name }), a: tr(single ? 'The {name} trip costs {price} per person.' : 'The {name} trip starts from {price} per person. The price depends on the duration and the hotel you choose.', { name, price }) },
    trip.lengths && { q: tr('How long is the {name} trip?', { name }), a: `${trip.lengths}.` },
    { q: tr('When is the next {name} trip?', { name }), a: free.length ? tr('The next dates are: {dates}. Choose yours at the top of this page.', { dates: dates(free.slice(0, 5)) }) : tr('There are no open dates right now. Message us to hear about new ones.') },
    trip.meeting && { q: tr('Where does the {name} trip start?', { name }), a: tr('We meet at {place}. We confirm the time with you before the trip.', { place: trip.meeting }) },
  ].filter(Boolean)

  const checkout = () => { setOpen(true); track('booking_started', { trip: slug }) }

  const images = trip.images.length ? trip.images : [trip.image ?? placeholder]
  const order = { trip, image: trip.image ?? images[0], length: o?.length, departure: chosen, pack: p, count, total }

  return (
    <>
      <section className="iv-trip">
        <div className="iv-trip__gallery">
          <TripPhotos key={trip.slug} name={trip.name} images={images}>
            <Headline as="h1" size="xl" tone="white" kicker={tr('Trip to')}>{trip.name}<span className="iv-dot">.</span></Headline>
          </TripPhotos>
        </div>

        <dl className="iv-trip__facts">
          {facts.map(([Icon, label, value]) => <div key={label}><Icon size={22} strokeWidth={2.25} aria-hidden="true" /><dt>{tr(label)}</dt><dd>{value}</dd></div>)}
          <div><span className={`iv-status iv-status--${trip.status}`}>{tr(statusText[trip.status])}</span></div>
        </dl>

        <div className="iv-trip__wizard" id="book">
          {!booked && (
            <div className="iv-trip__pane">
              <h3 id="trip-duration">{tr('1. Select duration')}</h3>
              <div className="iv-trip__opts" role="group" aria-labelledby="trip-duration">
                {options.map((x, i) => (
                  <button key={x.id} type="button" className="iv-trip__opt" aria-pressed={i === opt} onClick={() => { setOpt(i); setDate(null); setPkg(0) }}>
                    <b>{x.length}</b><small>{gone(x) ? tr('Sold out') : x.departures.length ? tr('Available in {months}', { months: months(x.departures) }) : tr('No dates yet')}</small>
                  </button>
                ))}
              </div>

              <h3 id="trip-date">{tr('2. Select departure date')}</h3>
              <div className="iv-trip__dates" role="group" aria-labelledby="trip-date">
                {o?.departures.map((d) => (
                  <button key={d.id} type="button" disabled={d.left === 0} aria-pressed={d.id === chosen?.id} onClick={() => setDate(d.id)}>{day(d.departs_on)}{d.left === 0 ? <small>{tr('Sold out')}</small> : d.left <= 5 && d.left != null && <small>{tr('{n} left', { n: d.left })}</small>}</button>
                ))}
              </div>
              {!chosen && <p className="iv-trip__error">{tr(o?.departures.length || trip.status === 'full' ? 'These dates are sold out. Message us to hear about new ones.' : 'No upcoming departures right now, check back soon.')}</p>}

              <h3 id="trip-package">{tr('Select hotel / camp package')}</h3>
              <div className="iv-trip__pkgs" role="group" aria-labelledby="trip-package">
                {packages.map((x, i) => (
                  <button key={x.id} type="button" className="iv-trip__opt" aria-pressed={i === pkg} onClick={() => setPkg(i)}>
                    <span><b>{x.name}</b><small>{x.board}</small></span>
                    {x.price != null && <span className="iv-trip__price">{egp(x.price)}<small>{tr('per person')}</small></span>}
                  </button>
                ))}
              </div>
              {!packages.length && <p className="iv-trip__error">{tr('Hotels for this duration are coming soon.')}</p>}

              {drive.length > 0 && (
                <div className="iv-trip__links">
                  {drive.map(([label, about, Icon, href]) => (
                    <a key={label} className="iv-trip__opt iv-trip__link" href={href} target="_blank" rel="noreferrer">
                      <Icon size={24} aria-hidden="true" /><span><b>{tr(label)}</b><small>{about}</small></span><ArrowUpRight size={20} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              )}

              <div className="iv-trip__who">
                <h3>{tr('Number of travelers')}</h3>
                <Counter count={count} setCount={setCount} />
              </div>

              <div className="iv-trip__foot">
                <div><small>{tr('Total price')}</small><strong>{sum}</strong></div>
                <Button variant="primary" disabled={!bookable} aria-haspopup="dialog" onClick={checkout}>{next}</Button>
              </div>
            </div>
          )}

          {booked && (
            <div className="iv-trip__pane iv-trip__done">
              <span className="iv-trip__tick" aria-hidden="true" />
              <h2>{tr('Request received')}<span className="iv-dot">.</span></h2>
              <p>{tr('Reference')}: <b>{booked.ref}</b></p>
              <div className="iv-pay__go">
                <Button aria-haspopup="dialog" onClick={() => setOpen(true)}>{tr('View my booking')}</Button>
                <Button href="/trips" variant="outline">{tr('See more trips')}</Button>
              </div>
            </div>
          )}
          <Checkout open={open} onClose={() => setOpen(false)} order={order} setCount={setCount} booked={booked} onBooked={setBooked} />
        </div>

        <div className="iv-trip__info">
          {intro && <p className="body-l iv-trip__about">{intro}</p>}
          {trip.description && <p className="body-l iv-trip__about">{trip.description}</p>}
          {trip.inclusions.length > 0 && (
            <div className="iv-trip__box iv-trip__box--in">
              <h2 className="iv-trip__sub">{tr('Included')}</h2>
              <ul className="iv-trip__list">{trip.inclusions.map((x) => <li key={x}><bdi>{x}</bdi></li>)}</ul>
            </div>
          )}
          {trip.extras.length > 0 && (
            <div className="iv-trip__box iv-trip__extras">
              <h2 className="iv-trip__sub">{tr('Not included / extra cost')}</h2>
              <ul>{trip.extras.map((x) => <li key={x}><bdi>{x}</bdi></li>)}</ul>
            </div>
          )}
        </div>
      </section>
      {!booked && <ReserveBar price={price} status={trip.status} total={sum} bookable={bookable} next={next} onContinue={checkout} />}
      <CustomTrip destination={trip.name} />
      <Faq topic="Trips" first={questions} />
    </>
  )
}
