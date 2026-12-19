import { photo } from '../lib/api'
import { useContent } from '../lib/content'
import { tr } from '../lib/lang'
import { sampleClients } from '../data/samples'

const initials = (name) => name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()

function Group({ list, hidden }) {
  return (
    <ul className="iv-clients__group" aria-hidden={hidden || undefined}>
      {list.map(({ name, logo }, i) => (
        <li key={i}>
          <span className="iv-clients__logo" aria-hidden="true">{logo ? <img src={photo(logo)} alt={tr('{name} logo', { name })} /> : initials(name)}</span>
          <span className="iv-clients__name">{name}</span>
        </li>
      ))}
    </ul>
  )
}

// One line that never ends: the same group again and again, sliding left by one group width.
// Enough copies to fill a 2600px screen, a client is at least 136px wide.
export function ClientStrip() {
  const { title, items, hidden } = useContent('clients')
  const clients = items.length ? items : sampleClients
  if (hidden || !clients.length) return null
  const copies = Math.ceil(2600 / (clients.length * 136)) + 1
  return (
    <section className="iv-clients" aria-labelledby="clients-title">
      <h2 id="clients-title" className="caption">{title}</h2>
      <div className="iv-clients__row" style={{ '--clients-time': `${clients.length * 4}s`, '--copies': copies }}>
        {Array.from({ length: copies }, (_, i) => <Group key={i} list={clients} hidden={i > 0} />)}
      </div>
    </section>
  )
}
