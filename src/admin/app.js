import { useEffect, useState } from 'react'
import { db, q } from './db'

// The admin page as an app on the phone: the icon on the home screen, and notifications that also arrive when it is closed.
export const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true

// Android Chrome offers to install by itself: keep the offer for our own button. iPhones have no such thing, people do it by hand
let offer = null
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e })
// -> true when the phone showed its own install question
export async function install() {
  if (!offer) return false
  offer.prompt()
  await offer.userChoice
  offer = null
  return true
}

// the files that make /admin an app. Only while the admin page is open, so the website itself stays a normal website
export function useAppFiles() {
  useEffect(() => {
    const link = document.querySelector('link[rel=manifest]') ?? document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'manifest', href: '/admin.webmanifest' }))
    const view = document.querySelector('meta[name=viewport]')
    const before = view.content
    view.content = 'width=device-width, initial-scale=1, viewport-fit=cover' // lets the bottom bar reach the edge of the screen
    return () => { link.remove(); view.content = before }
  }, [])
}

/* notifications */

// an iPhone has these only inside the installed app
const canPush = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
async function ask(body) {
  const { data: { session } } = await db.auth.getSession()
  // the public key opens Supabase's lock on functions, the function itself checks that the token belongs to an admin
  const headers = { Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`, 'x-admin-token': session.access_token }
  const { data, error } = await db.functions.invoke('admin-push', { body, headers })
  if (error) throw error
  return data
}
const device = async () => (canPush ? (await navigator.serviceWorker.getRegistration('/admin'))?.pushManager.getSubscription() : null)
const remember = async (sub) => {
  const { endpoint, keys } = sub.toJSON()
  const { data } = await db.auth.getUser()
  await q(db.from('admin_devices').upsert({ endpoint, p256dh: keys.p256dh, auth: keys.auth, user_id: data.user.id }))
}

async function turnOn() {
  if (await Notification.requestPermission() !== 'granted') throw new Error('Notifications are blocked. Open your phone settings, Notifications, Infinity Admin, and allow them.')
  try {
    await navigator.serviceWorker.register('/admin-sw.js', { scope: '/admin' })
    const { key } = await ask({ action: 'key' })
    const reg = await navigator.serviceWorker.getRegistration('/admin')
    if (!reg.active) await new Promise((done) => { const w = reg.installing ?? reg.waiting; w.addEventListener('statechange', () => w.state === 'activated' && done()) })
    const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key })
    await remember(sub)
    const { sent } = await ask({ action: 'test', endpoint: sub.endpoint })
    if (!sent) throw new Error('the test was not delivered')
  } catch (e) {
    console.error(e)
    await turnOff()
    throw new Error('Phone notifications could not be connected. For now you get alerts while this page is open.', { cause: e })
  }
}

// also when signing out: a phone without an admin must not keep getting guest names
export async function turnOff() {
  const sub = await device().catch(() => null)
  if (!sub) return
  await db.from('admin_devices').delete().eq('endpoint', sub.endpoint)
  await sub.unsubscribe().catch(() => {})
}

// -> [state, turn on]. state: off | on | none (this browser can't)
export function usePush(isAdmin) {
  const [state, setState] = useState('none')
  useEffect(() => {
    if (!isAdmin || !canPush) return
    device().then((sub) => {
      setState(sub ? 'on' : 'off')
      if (sub) return remember(sub) // in case the list lost it
    }).catch(() => {})
  }, [isAdmin])
  return [state, async () => { await turnOn(); setState('on') }]
}
