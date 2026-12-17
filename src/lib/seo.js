import { SITE, arPath } from '../data/seo'
import { isAr, tr } from './lang'

function tag(selector, create, attr, value) {
  let el = document.head.querySelector(selector)
  if (value == null) return el?.remove()
  if (!el) {
    el = document.createElement(create.tag)
    Object.entries(create.attrs).forEach(([k, v]) => el.setAttribute(k, v))
    document.head.append(el)
  }
  el.setAttribute(attr, value)
}
const meta = (key, name, value) => tag(`meta[${key}="${name}"]`, { tag: 'meta', attrs: { [key]: name } }, 'content', value)

// path = null: a page that should not be in search results (not found)
export function setSeo({ title, description, path }) {
  title = tr(title)
  description = description && tr(description)
  document.title = title
  const url = path == null ? null : SITE + (isAr ? arPath(path) : path)
  for (const [lang, p] of [['en', path], ['ar', path && arPath(path)], ['x-default', path]]) {
    tag(`link[hreflang="${lang}"]`, { tag: 'link', attrs: { rel: 'alternate', hreflang: lang } }, 'href', p == null ? null : SITE + p)
  }
  tag('link[rel="canonical"]', { tag: 'link', attrs: { rel: 'canonical' } }, 'href', url)
  meta('property', 'og:url', url)
  meta('name', 'robots', path == null ? 'noindex' : null)
  meta('property', 'og:title', title)
  if (description) {
    meta('name', 'description', description)
    meta('property', 'og:description', description)
  }
}
