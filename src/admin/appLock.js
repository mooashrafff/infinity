import { useEffect, useState } from 'react'
import { installed } from './app'

// The lock of the installed app. The sign in is kept on the phone (notifications need it), so opening the app asks
// for Face ID or the password first, and again after some minutes away.
// It protects a phone in someone else's hands. What an account may do is still decided by the database (RLS), not here.
const AWAY = 5 * 60 * 1000

export function useLock() {
  const [locked, setLocked] = useState(installed)
  useEffect(() => {
    if (!installed) return
    let left = null
    const change = () => {
      if (document.hidden) left = Date.now()
      else if (left && Date.now() - left >= AWAY) setLocked(true)
    }
    document.addEventListener('visibilitychange', change)
    return () => document.removeEventListener('visibilitychange', change)
  }, [])
  return [locked, setLocked]
}

/* Face ID (Touch ID, fingerprint): a passkey made on this phone. Its number is kept here; the face never leaves the phone */

export const faceName = /iPhone|iPad|Macintosh/.test(navigator.userAgent) ? 'Face ID' : 'fingerprint or face'
const key = (userId) => `iv-admin-face:${userId}`
export const savedFace = (userId) => { try { return localStorage.getItem(key(userId)) } catch { return null } }
const random = () => crypto.getRandomValues(new Uint8Array(32))
const toText = (buffer) => btoa(String.fromCharCode(...new Uint8Array(buffer)))
const toBytes = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0))

// -> [state, turn on, turn off, offer it now?, not now]. state: off | on | none (not the app, or the phone can't)
export function useFace(user) {
  const [state, setState] = useState('none')
  const [skipped, setSkipped] = useState(false)
  const id = user?.id
  useEffect(() => {
    setState('none')
    try { setSkipped(Boolean(localStorage.getItem(`${key(id)}:skip`))) } catch { setSkipped(true) }
    if (!id || !installed) return
    let gone = false
    window.PublicKeyCredential?.isUserVerifyingPlatformAuthenticatorAvailable?.().then((can) => { if (can && !gone) setState(savedFace(id) ? 'on' : 'off') }).catch(() => {})
    return () => { gone = true }
  }, [id])
  async function turnOn() {
    try {
      const made = await navigator.credentials.create({ publicKey: {
        challenge: random(),
        rp: { name: 'Infinity Vibes Admin' },
        user: { id: new TextEncoder().encode(id), name: user.email, displayName: user.email },
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
        authenticatorSelection: { authenticatorAttachment: 'platform', residentKey: 'discouraged', userVerification: 'required' },
      } })
      localStorage.setItem(key(id), toText(made.rawId))
    } catch (e) {
      throw new Error(`Could not turn on ${faceName}. Please try again.`, { cause: e })
    }
    setState('on')
  }
  const skip = () => { try { localStorage.setItem(`${key(id)}:skip`, '1') } catch { /* asked again next time */ } setSkipped(true) }
  const turnOff = () => { skip(); localStorage.removeItem(key(id)); setState('off') }
  return [state, turnOn, turnOff, state === 'off' && !skipped, skip]
}

export async function checkFace(userId, signal) {
  const answer = await navigator.credentials.get({ signal, publicKey: {
    challenge: random(), userVerification: 'required',
    allowCredentials: [{ type: 'public-key', id: toBytes(savedFace(userId)), transports: ['internal'] }],
  } })
  // byte 32 holds the flags, 4 = the phone really checked the person
  if (!(new Uint8Array(answer.response.authenticatorData)[32] & 4)) throw new Error('not checked')
}
