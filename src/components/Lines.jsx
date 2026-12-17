import { Fragment } from 'react'

// 'a\nb' -> a<br/>b, for headlines typed on several lines in the admin
export function Lines({ text }) {
  return text.split('\n').map((l, i) => <Fragment key={i}>{i > 0 && <br />}{l}</Fragment>)
}
