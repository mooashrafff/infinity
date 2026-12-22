import { useCallback, useEffect, useRef, useState } from 'react'
import { Lock as LockIcon, ScanFace } from 'lucide-react'
import { Button } from '../components/Button'
import { checkFace, faceName, savedFace } from './appLock'
import { db } from './db'

export function Lock({ user, onOpen, onSignOut }) {
  const ref = useRef(null)
  const asking = useRef(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const face = Boolean(savedFace(user.id) && window.PublicKeyCredential)

  const tryFace = useCallback(async (quiet) => {
    asking.current?.abort() // one question at a time
    const mine = asking.current = new AbortController()
    setError('')
    try {
      await checkFace(user.id, mine.signal)
      if (!mine.signal.aborted) onOpen()
    } catch {
      if (!quiet && !mine.signal.aborted) setError(`${faceName === 'Face ID' ? 'Face ID' : 'That'} did not work. Try again or use your password.`)
    }
  }, [user.id, onOpen])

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
    const password = new FormData(e.currentTarget).get('password')
    setBusy(true)
    const { error } = await db.auth.signInWithPassword({ email: user.email, password })
    setBusy(false)
    if (error) setError(error.message === 'Invalid login credentials' ? 'Wrong password.' : error.message)
    else onOpen()
  }

  return (
    <dialog ref={ref} className="mgr-lock" aria-labelledby="lock-title" onCancel={(e) => e.preventDefault()} onClose={() => ref.current?.showModal()}>
      <form className="mgr-login" onSubmit={onSubmit}>
        <LockIcon size={32} aria-hidden="true" />
        <h1 id="lock-title">The app is locked</h1>
        <p>{user.email}</p>
        {face && <Button type="button" onClick={() => tryFace(false)}><ScanFace size={20} aria-hidden="true" />Open with {faceName}</Button>}
        <input name="email" type="email" value={user.email} readOnly hidden autoComplete="username" />
        <label>{face ? 'Or your password' : 'Password'}<input name="password" type="password" required autoComplete="current-password" /></label>
        {error && <p className="mgr__error" role="alert">{error}</p>}
        <Button type="submit" variant={face ? 'outline' : 'primary'} disabled={busy}>{busy ? 'Checking...' : 'Open'}</Button>
        <button type="button" className="mgr__link" onClick={onSignOut}>Sign out</button>
      </form>
    </dialog>
  )
}
