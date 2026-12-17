import { use } from 'react'
import { defaults } from '../data/content'
import { rest } from './api'

// One fetch per page load, shared by every section. It never rejects: if the table can't be read (or takes over
// 5 seconds) the site shows its built-in content instead of an error.
let content
export const contentPromise = () => (content ??= Promise.race([
  rest('page_content?select=key,value'),
  new Promise((resolve) => setTimeout(resolve, 5000, [])),
]).then((rows) => Object.fromEntries(rows.map((r) => [r.key, r.value]))).catch(() => ({})))

// suspends until loaded; saved fields win over the built-in ones
export const useContent = (key) => ({ ...defaults[key], ...use(contentPromise())[key] })

export const waLink = (number, text = '') => `https://wa.me/${number.replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`
