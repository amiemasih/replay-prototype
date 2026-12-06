import { useState } from 'react'
import Icon from '../components/Icon.jsx'
import Layout from '../components/Layout.jsx'
import { PRIVACY_RULES, coachById } from '../data.js'
import { go, useStore } from '../store.jsx'
import { StatusTag, skillName } from './Athlete.jsx'

export default function Parent() {
  const { state, dispatch } = useStore()
  const [confirmDelete, setConfirmDelete] = useState(null)
  const name = state.athleteName || 'your athlete'
  const mine = state.submissions.filter((s) => s.mine)
  const pending = mine.filter((s) => s.status === 'awaiting-parent')
  const others = mine.filter((s) => s.status !== 'awaiting-parent').slice().reverse()

  return (
    <Layout role="parent" title={state.athleteName ? `${state.athleteName}'s account` : "Your athlete's account"}>
      <h2 className="section-title">Waiting for your approval</h2>
      {pending.length === 0 && <p className="empty">Nothing to approve right now.</p>}
      {pending.map((s) => {
        const coach = coachById(s.coachId)
        return (
          <div key={s.id} className="card approval">
            <p>
              <strong>
                {skillName(s.sport, s.skill)}
              </strong>{' '}
              video to <strong>{coach?.name}</strong> <span className="badge"><Icon name="check" size="0.9em" /> Verified</span>
            </p>
            <dl>
              <dt>Video</dt>
              <dd>{s.fileName}</dd>
              <dt>Asked the coach</dt>
              <dd>"{s.lookAt}"</dd>
              {s.howIPlay && (
                <>
                  <dt>Shared about how they play</dt>
                  <dd>"{s.howIPlay}"</dd>
                </>
              )}
            </dl>
            <p className="muted">Only this coach will see the video. You can delete it at any time.</p>
            <div className="row">
              <button className="btn primary" onClick={() => dispatch({ type: 'approve', id: s.id })}>
                <Icon name="check" /> Approve and send
              </button>
              <button className="btn secondary" onClick={() => dispatch({ type: 'decline', id: s.id })}>
                <Icon name="x" /> Don't send
              </button>
            </div>
          </div>
        )
      })}

      <h2 className="section-title">All videos and feedback</h2>
      <p className="muted">You can see every piece of feedback {name} receives.</p>
      <ul className="list">
        {others.map((s) => (
          <li key={s.id} className="list-item static">
            <span className="list-main">
              <strong>{skillName(s.sport, s.skill)}</strong>
              <span className="muted">
                {s.date} · {coachById(s.coachId)?.name}
              </span>
              <StatusTag status={s.status} />
              <span className="row small">
                {s.feedbackId && (
                  <button className="link-btn" onClick={() => go(`/athlete/feedback/${s.feedbackId}`)}>
                    Read feedback
                  </button>
                )}
                {confirmDelete === s.id ? (
                  <>
                    <span>Delete video and feedback?</span>
                    <button
                      className="link-btn danger"
                      onClick={() => {
                        dispatch({ type: 'delete', id: s.id })
                        setConfirmDelete(null)
                      }}
                    >
                      Yes, delete
                    </button>
                    <button className="link-btn" onClick={() => setConfirmDelete(null)}>
                      Cancel
                    </button>
                  </>
                ) : (
                  <button className="link-btn danger" onClick={() => setConfirmDelete(s.id)}>
                    Delete
                  </button>
                )}
              </span>
            </span>
          </li>
        ))}
      </ul>

      <h2 className="section-title">How Replay keeps {name} safe</h2>
      <ul className="rules">
        {PRIVACY_RULES.map((r) => (
          <li key={r}>
            {r}
          </li>
        ))}
      </ul>
      <button className="btn secondary" onClick={() => go('/privacy')}>
        Report a coach or read the full rules
      </button>
    </Layout>
  )
}
