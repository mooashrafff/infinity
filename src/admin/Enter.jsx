import { useCallback, useEffect, useRef, useState } from 'react'
import { ScanFace } from 'lucide-react'
import { Button } from '../components/Button'
import { installed } from './app'
import { checkFace, faceName, savedFace } from './appLock'
import { db } from './db'

const Icon = () => <img src="/imgs/apple-touch-icon.png" alt="" width="84" height="84" />

// while the session is looked up: the same full screen, so nothing jumps
export const Opening = ({ children }) => <div className="mgr-enter"><div className="mgr-enter__in"><Icon /><p role="status">{children}</p></div></div>

// One full screen for signing in and for the locked app. `user` = already signed in on this phone, the app is only locked:
// then Face ID can open it. onStart runs before a new sign in, onFail when it was refused, onOpen when the app may open.
export function Enter({ user, onStart, onFail, onOpen, onSignOut }) {
  const ref = useRef(null)
  const asking = useRef(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const id = user?.id
  const face = Boolean(id && savedFace(id) && window.PublicKeyCredential)

  const tryFace = useCallback(async (quiet) => {
    asking.current?.abort() // one question at a time
    const mine = asking.current = new AbortController()
    setError('')
    try {
      await checkFace(id, mine.signal)
      if (!mine.signal.aborted) onOpen()
    } catch {
      if (!quiet && !mine.signal.aborted) setError(`${faceName === 'Face ID' ? 'Face ID' : 'That'} did not work. Try again or use your password.`)
    }
  }, [id, onOpen])

  // a modal dialog: it also covers a popup that was open when the app locked
  useEffect(() => {
    const el = ref.current
    if (!el.open) el.showModal()
    if (face) tryFace(true) // some phones only ask after a tap: the button is there
    return () => asking.current?.abort()
  }, [face, tryFace])

  async function onSubmit(e) {
    e.preventDefault()
    asking.current?.abort()
    const f = new FormData(e.currentTarget)
    setBusy(true)
    setError('')
    onStart?.() // before the session arrives, so the app doesn't ask twice
    const { error } = await db.auth.signInWithPassword({ email: f.get('email'), password: f.get('password') })
    setBusy(false)
    if (!error) return onOpen()
    onFail?.()
    setError(error.message === 'Invalid login credentials' ? 'Wrong email or password.' : error.message)
  }

  return (
    <dialog ref={ref} className="mgr-enter" aria-labelledby="enter-title" onCancel={(e) => e.preventDefault()} onClose={() => ref.current?.showModal()}>
      <form className="mgr-enter__in" onSubmit={onSubmit}>
        <Icon />
        {/* takes the first focus, so the keyboard doesn't jump up over the screen */}
        <h1 id="enter-title" tabIndex={-1} autoFocus>{user ? 'Welcome back' : 'Admin sign in'}</h1>
        <label>Email<input name="email" type="email" required autoComplete="username" defaultValue={user?.email} /></label>
        <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
        {error && <p className="mgr__error" role="alert">{error}</p>}
        <Button type="submit" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</Button>
        {face && (
          <>
            <span className="mgr-enter__or">or</span>
            <Button type="button" variant="outline" onClick={() => tryFace(false)}><ScanFace size={22} aria-hidden="true" />Use {faceName}</Button>
          </>
        )}
        {installed && !face && <p className="mgr-enter__note">Sign in once with your password. Then you can turn on {faceName}.</p>}
        {user && <button type="button" className="mgr__link" onClick={onSignOut}>Sign out of this phone</button>}
      </form>
    </dialog>
  )
}

// right after signing in, once
export function FaceOffer({ turnOn, onSkip }) {
  const [error, setError] = useState('')
  return (
    <div className="mgr-enter">
      <div className="mgr-enter__in">
        <ScanFace size={72} strokeWidth={1.5} aria-hidden="true" />
        <h1>Use {faceName}?</h1>
        <p>Next time, open the app with {faceName} instead of typing your password.</p>
        {error && <p className="mgr__error" role="alert">{error}</p>}
        <Button type="button" onClick={() => turnOn().catch((e) => setError(e.message))}>Turn on {faceName}</Button>
        <button type="button" className="mgr__link" onClick={onSkip}>Not now</button>
      </div>
    </div>
  )
}
