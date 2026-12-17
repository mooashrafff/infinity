import { photo } from '../lib/api'
import { useContent } from '../lib/content'
import { sampleClients } from '../data/samples'

const initials = (name) => name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()

function Group({ list, hidden }) {
  return (
    <ul className="iv-clients__group" aria-hidden={hidden || undefined}>
      {list.map(({ name, logo }, i) => (
        <li key={i}>
          <span className="iv-clients__logo" aria-hidden="true">{logo ? <img src={photo(logo)} alt="" /> : initials(name)}</span>
          <span className="iv-clients__name">{name}</span>
        </li>
      ))}
    </ul>
  )
}

// Two identical groups slide left by one group width, so the loop has no visible jump. Under 6 clients it stays still.
export function ClientStrip() {
  const { title, items, hidden } = useContent('clients')
  const clients = items.length ? items : sampleClients
  if (hidden || !clients.length) return null
  const moving = clients.length >= 6
  return (
    <section className="iv-clients" aria-labelledby="clients-title">
      <h2 id="clients-title" className="caption">{title}</h2>
      <div className={`iv-clients__row${moving ? ' iv-clients__row--moving' : ''}`} style={{ '--clients-time': `${clients.length * 4}s` }}>
        <Group list={clients} />
        {moving && <><Group list={clients} hidden /><Group list={clients} hidden /></>}
      </div>
    </section>
  )
}
