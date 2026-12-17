import { Link } from 'react-router-dom'
import { path, tr } from '../lib/lang'

// in-app page -> client-side Link, "/#hash" -> plain anchor (full load, browser scrolls to it)
export function NavLink({ label, href, ...rest }) {
  return href.includes('#')
    ? <a href={path(href)} {...rest}>{tr(label)}</a>
    : <Link to={href} {...rest}>{tr(label)}</Link>
}
