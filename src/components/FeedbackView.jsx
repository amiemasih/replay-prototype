import { useEffect, useState } from 'react'
import Icon from './Icon.jsx'
import { coachById } from '../data.js'

function feedbackToText(fb) {
  return [
    "What you're doing well.",
    ...fb.doingWell,
    'What to improve.',
    ...fb.improve.map((i) => `${i.focus}. ${i.text}`),
    'Why it matters.',
    fb.why,
    `Try this drill: ${fb.drill.name}.`,
    ...fb.drill.steps,
    fb.drill.reps,
    'Upload again.',
    fb.uploadAgain,
  ].join(' ')
}

export function ReadAloud({ feedback }) {
  const [speaking, setSpeaking] = useState(false)
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window

  useEffect(() => () => supported && window.speechSynthesis.cancel(), [supported])

  if (!supported) return null

  const toggle = () => {
    if (speaking) {
      window.speechSynthesis.cancel()
      setSpeaking(false)
      return
    }
    const u = new SpeechSynthesisUtterance(feedbackToText(feedback))
    u.rate = 0.95
    u.onend = () => setSpeaking(false)
    window.speechSynthesis.speak(u)
    setSpeaking(true)
  }

  return (
    <button className="btn secondary" onClick={toggle} aria-pressed={speaking}>
      <Icon name={speaking ? 'stop' : 'speaker'} /> {speaking ? 'Stop reading' : 'Read it to me'}
    </button>
  )
}

export default function FeedbackView({ feedback }) {
  const coach = coachById(feedback.coachId)
  const [showAdapted, setShowAdapted] = useState(false)

  return (
    <div className="feedback">
      <div className="coach-line">
        <span className="avatar" aria-hidden="true">
          <Icon name="user" />
        </span>
        <div>
          <strong>{coach?.name}</strong> <span className="badge"><Icon name="check" size="0.9em" /> Verified</span>
          <div className="muted">{feedback.date}</div>
        </div>
      </div>

      <section className="fb-part">
        <h2>
          <span className="num" aria-hidden="true">1</span> What you're doing well
        </h2>
        <ul>
          {feedback.doingWell.map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ul>
      </section>

      <section className="fb-part">
        <h2>
          <span className="num" aria-hidden="true">2</span> What to improve
        </h2>
        {feedback.improve.map((imp, i) => (
          <div key={i} className="improve">
            <p className="focus-tag">
              Focus: <strong>{imp.focus}</strong>
              {imp.time && <span className="time"> · at {imp.time} in your video</span>}
            </p>
            <p>{imp.text}</p>
          </div>
        ))}
      </section>

      <section className="fb-part">
        <h2>
          <span className="num" aria-hidden="true">3</span> Why it matters
        </h2>
        <p>{feedback.why}</p>
      </section>

      <section className="fb-part drill">
        <h2>
          <span className="num" aria-hidden="true">4</span> Try this drill: {feedback.drill.name}
        </h2>
        <ol>
          {feedback.drill.steps.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ol>
        <p className="reps">
          <strong>How much:</strong> {feedback.drill.reps}
        </p>
        {feedback.drill.adapted && (
          <>
            <button
              className="link-btn"
              aria-expanded={showAdapted}
              onClick={() => setShowAdapted((v) => !v)}
            >
              {showAdapted ? 'Hide' : 'Show'} adapted version
            </button>
            {showAdapted && <p className="adapted">{feedback.drill.adapted}</p>}
          </>
        )}
      </section>

      <section className="fb-part">
        <h2>
          <span className="num" aria-hidden="true">5</span> Upload again
        </h2>
        <p>{feedback.uploadAgain}</p>
      </section>
    </div>
  )
}
