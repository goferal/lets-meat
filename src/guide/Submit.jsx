import React, { useState } from 'react'
import { PageIntro, More } from './common'
const url = import.meta.env.VITE_SUBMISSIONS_URL
const token = import.meta.env.VITE_SUBMISSIONS_PUBLISHABLE_KEY
export const enabled = Boolean(
  url && /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url) && token?.startsWith('sb_publishable_'),
)
export function Submit({ initial }) {
  const [kind, setKind] = useState(initial === 'raffle' ? 'raffle' : 'story')
  const [state, setState] = useState('')
  async function send(e) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const value = (k) => data.get(k).trim()
    if (value('website') || state === 'sending') return
    if (value('town').length < 2 || value('details').length < 10) return setState('short')
    setState('sending')
    try {
      const result = await fetch(url + '/rest/v1/submissions', {
        method: 'POST',
        headers: { apikey: token, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({
          kind,
          town: value('town'),
          details: value('details'),
          email: value('email') || null,
        }),
        signal: AbortSignal.timeout(15000),
      })
      if (result.status !== 201) throw Error()
      setState('received')
    } catch {
      setState('error')
    }
  }
  return (
    <div className="wrap page">
      <PageIntro tag="From the community" title="Pull up a chair.">
        Tell us about a raffle or someone who makes the night special.
      </PageIntro>
      {state === 'received' ? (
        <div role="status">
          <h2>Thanks for the tip.</h2>
          <p>We received it for review.</p>
          <More to="#raffles">Find a raffle</More>
        </div>
      ) : (
        <form className="tip" onSubmit={send}>
          <fieldset disabled={state === 'sending'}>
            <label>
              I’m sharing
              <select value={kind} onChange={(e) => setKind(e.target.value)}>
                <option value="story">A story</option>
                <option value="raffle">A raffle or correction</option>
              </select>
            </label>
            <label>
              Town and state
              <input name="town" required minLength={2} maxLength={100} />
            </label>
            <label>
              {kind === 'story'
                ? 'Who brought you to your first raffle? What keeps you coming back?'
                : 'Include the venue, date, time and a link to the schedule if you have one.'}
              <textarea name="details" rows={6} required minLength={10} maxLength={3000} />
            </label>
            <label>
              Your email (optional, for follow-up)
              <input type="email" name="email" maxLength={254} />
            </label>
            <input name="website" hidden tabIndex={-1} autoComplete="off" />
            <p className="fine">
              We store submissions privately for editorial review. Nothing posts automatically.
              Please leave out other people’s contact details.
            </p>
            <button className="btn">{state === 'sending' ? 'Sending…' : 'Send for review'}</button>
          </fieldset>
          {state === 'short' && (
            <p role="alert">Add your town and at least 10 characters of detail.</p>
          )}
          {state === 'error' && (
            <p role="alert">
              We couldn’t confirm receipt. Your text is still here. Please try again later.
            </p>
          )}
        </form>
      )}
    </div>
  )
}
