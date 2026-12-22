import { use } from 'react'
import { defaults } from '../data/content'
import { rest } from './api'
import { isAr, setAdded, trAll } from './lang'
import { allEvents } from './events'

// One fetch per page load, shared by every section. It never rejects: if the table can't be read (or takes over
// 5 seconds) the site shows its built-in content instead of an error.
let content
export const contentPromise = () => (content ??= Promise.race([
  rest('page_content?select=key,value'),
  new Promise((resolve) => setTimeout(resolve, 5000, [])),
]).then((rows) => Object.fromEntries(rows.map((r) => [r.key, r.value]))).catch(() => ({})).then((all) => {
  setAdded(all.arabic?.texts ?? {})
  return all
}))

// suspends until loaded; saved fields win over the built-in ones
export function useContent(key) {
  const value = { ...defaults[key], ...use(contentPromise())[key] }
  return isAr ? trAll(value) : value
}

// every event with its own page, the texts still in English (the page translates them)
export const useEvents = () => allEvents(use(contentPromise()))

export const waLink = (number, text = '') => `https://wa.me/${number.replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`
