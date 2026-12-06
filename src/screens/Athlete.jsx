import Layout from '../components/Layout.jsx'
import Icon from '../components/Icon.jsx'
import FeedbackView, { ReadAloud } from '../components/FeedbackView.jsx'
import VideoPlayer from '../components/VideoPlayer.jsx'
import { SPORTS, coachById } from '../data.js'
import { useState } from 'react'
import { getVideoUrl, go, useStore } from '../store.jsx'

export const STATUS = {
  'awaiting-parent': { text: 'Waiting for parent OK' },
  'with-coach': { text: 'Coach is watching' },
  feedback: { text: 'Feedback ready' },
}

export function skillName(sport, skill) {
  return SPORTS[sport]?.skills.find((s) => s.id === skill)?.label ?? skill
}

export function StatusTag({ status }) {
  const s = STATUS[status]
  return (
    <span className={`status status-${status}`}>
      {s.text}
    </span>
  )
}

function AskName() {
  const { dispatch } = useStore()
  const [name, setName] = useState('')
  return (
    <Layout role="athlete" title="What's your name?">
      <form
        className="step"
        onSubmit={(e) => {
          e.preventDefault()
          if (name.trim()) dispatch({ type: 'name', name: name.trim() })
        }}
      >
        <label className="field">
          First name
          <span className="hint">Only you, your parent or guardian, and your coach will see it.</span>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" />
        </label>
        <button className="btn primary big" type="submit" disabled={!name.trim()}>
          Continue
        </button>
      </form>
    </Layout>
  )
}

export function AthleteHome() {
  const { state, dispatch } = useStore()
  const mine = state.submissions.filter((s) => s.mine).slice().reverse()

  if (!state.athleteName) return <AskName />

  return (
    <Layout role="athlete" title={`Hi ${state.athleteName}!`}>
      <p className="lead">What do you want to work on today?</p>
      <button className="link-btn" onClick={() => dispatch({ type: 'name', name: '' })}>
        Not {state.athleteName}? Change name
      </button>
      <button className="btn primary big hero-btn" onClick={() => go('/athlete/submit')}>
        Get feedback on a video
      </button>
      <button className="btn secondary big" onClick={() => go('/athlete/progress')}>
        See my progress
      </button>

      <h2 className="section-title">My videos</h2>
      {mine.length === 0 && <p className="empty">No videos yet.</p>}
      <ul className="list">
        {mine.map((s) => (
          <li key={s.id}>
            <button
              className="list-item"
              onClick={() => s.feedbackId && go(`/athlete/feedback/${s.feedbackId}`)}
              disabled={!s.feedbackId}
            >
              <span className="list-main">
                <strong>
                  {skillName(s.sport, s.skill)}
                  {s.followUp && ' (follow-up)'}
                </strong>
                <span className="muted">
                  {s.date} · {coachById(s.coachId)?.name}
                </span>
              </span>
              <StatusTag status={s.status} />
            </button>
          </li>
        ))}
      </ul>
    </Layout>
  )
}

export function Sent({ to }) {
  const { state } = useStore()
  const latest = state.submissions[state.submissions.length - 1]
  return (
    <Layout role="athlete" title={to === 'parent' ? 'Sent to your parent!' : 'Sent to your coach!'}>
      <div className="stamp" aria-hidden="true">
        {to === 'parent' ? 'Sent for OK' : 'Sent'}
      </div>
      {to === 'parent' ? (
        <p className="lead">
          Your parent or guardian will get a message to approve your video. After they say OK, it goes to your coach.
        </p>
      ) : (
        <p className="lead">Your coach will watch your video and send feedback. We'll let you know when it's ready.</p>
      )}
      <h2 className="section-title">What happens next</h2>
      <ol className="steps-list">
        <li className={to === 'parent' ? 'current' : 'done'}>
          <Icon name={to === 'parent' ? 'circle' : 'check'} /> Parent or guardian approves
        </li>
        <li className={to === 'parent' ? '' : 'current'}>
          <Icon name="circle" /> Coach watches your video
        </li>
        <li>
          <Icon name="circle" /> You get feedback and a drill to try
        </li>
      </ol>
      <button className="btn primary big" onClick={() => go('/athlete')}>
        Back to home
      </button>
      {to === 'parent' && (
        <button className="link-btn center" onClick={() => go('/parent')}>
          Prototype: switch to the parent view to approve
        </button>
      )}
      {to === 'coach' && (
        <button className="link-btn center" onClick={() => go(`/coach/review/${latest.id}`)}>
          Prototype: switch to the coach view to reply
        </button>
      )}
    </Layout>
  )
}

export function AthleteFeedback({ id }) {
  const { state } = useStore()
  const fb = state.feedback[id]
  if (!fb) return <NotFound />
  const sub = state.submissions.find((s) => s.id === fb.submissionId)
  const markers = fb.improve.filter((i) => i.time).map((i) => ({ time: i.time, label: i.focus }))

  return (
    <Layout role="athlete" title="Your feedback" back="/athlete">
      <p className="muted">
        {skillName(sub?.sport, sub?.skill)} · You asked: "{sub?.lookAt ?? fb.athleteNote}"
      </p>
      <VideoPlayer src={getVideoUrl(fb.submissionId)} label={fb.videoLabel ?? 'Your video'} markers={markers} />
      <ReadAloud feedback={fb} />
      <FeedbackView feedback={fb} />
      <div className="cta-box">
        <p>
          <strong>Ready to show what you practiced?</strong>
        </p>
        <button className="btn primary big" onClick={() => go('/athlete/submit')}>
          Upload a follow-up video
        </button>
      </div>
    </Layout>
  )
}

export function Progress() {
  const { state } = useStore()
  const mine = state.submissions.filter((s) => s.mine && s.feedbackId)
  const groups = {}
  for (const s of mine) {
    const key = `${s.sport}/${s.skill}`
    ;(groups[key] ||= []).push(s)
  }

  return (
    <Layout role="athlete" title="My progress" back="/athlete">
      {Object.keys(groups).length === 0 && <p className="empty">Get feedback on a video to start tracking progress.</p>}

      {Object.entries(groups).map(([key, subs]) => {
        const first = subs[0]
        const last = subs[subs.length - 1]
        const fbFirst = state.feedback[first.feedbackId]
        const fbLast = state.feedback[last.feedbackId]
        return (
          <section key={key} className="progress-group">
            <h2>
              {SPORTS[first.sport]?.label} · {skillName(first.sport, first.skill)}
            </h2>

            {subs.length > 1 ? (
              <>
                <div className="compare">
                  <div>
                    <p className="compare-label">Before · {first.date}</p>
                    <VideoPlayer src={getVideoUrl(first.id)} label="First video" />
                  </div>
                  <div>
                    <p className="compare-label">Now · {last.date}</p>
                    <VideoPlayer src={getVideoUrl(last.id)} label="Latest video" />
                  </div>
                </div>
                <div className="change-box">
                  <h3>What changed</h3>
                  <ul>
                    {fbFirst.improve.map((i) => (
                      <li key={i.focus}>
                        You worked on <strong>{i.focus.toLowerCase()}</strong>.{' '}
                        {fbLast.doingWell[0]}
                      </li>
                    ))}
                    {fbLast.improve.map((i) => (
                      <li key={i.focus}>
                        Next focus: <strong>{i.focus.toLowerCase()}</strong>
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            ) : (
              <p className="muted">Upload a follow-up video to see a before-and-after comparison.</p>
            )}

            <h3>History</h3>
            <ol className="history">
              {subs.map((s) => {
                const fb = state.feedback[s.feedbackId]
                return (
                  <li key={s.id}>
                    <div className="history-date">{s.date}</div>
                    <div className="history-body">
                      <strong>{s.followUp ? 'Follow-up video' : 'First video'}</strong>
                      <span>Focus: {fb.improve.map((i) => i.focus).join(', ')}</span>
                      <span>
                        Drill: {fb.drill.name}
                      </span>
                      <button className="link-btn" onClick={() => go(`/athlete/feedback/${fb.id}`)}>
                        Read feedback
                      </button>
                    </div>
                  </li>
                )
              })}
            </ol>
          </section>
        )
      })}
    </Layout>
  )
}

export function NotFound() {
  return (
    <Layout title="Page not found" back="/">
      <p>That page doesn't exist in this prototype.</p>
    </Layout>
  )
}
