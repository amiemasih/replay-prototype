import { useRef, useState } from 'react'
import Icon from '../components/Icon.jsx'
import Layout from '../components/Layout.jsx'
import BallScene from '../components/BallScene.jsx'
import { CODE_OF_CONDUCT, PRIVACY_RULES } from '../data.js'
import { go, useStore } from '../store.jsx'

export function Welcome() {
  const { dispatch } = useStore()
  const logoRef = useRef(null)
  // The intro: each tagline line appears with its part of the animation.
  //   "Send a video" = the first shot misses
  //   "Get feedback from a verified coach" = the logo is pressed and the ball rewinds
  //   "Get better." = the second shot goes in
  // Then the "Replay" title is highlighted, so it reads last. Clicking the logo plays it again.
  const [shown, setShown] = useState(0) // how many tagline lines are showing
  const [done, setDone] = useState(false)
  const [run, setRun] = useState(0)

  const pressLogo = () => {
    const el = logoRef.current
    if (!el) return
    el.classList.remove('pressed')
    void el.offsetWidth // restart the CSS animation
    el.classList.add('pressed')
  }
  const onStep = (name) => {
    if (name === 'miss') setShown(1)
    if (name === 'rewind') setShown(2)
    if (name === 'goal') setShown(3)
  }
  const onDone = () => {
    setShown(3)
    setDone(true)
    pressLogo() // the logo spins as "Replay" is highlighted
  }
  const replayIntro = () => {
    pressLogo()
    setShown(0)
    setDone(false)
    setRun((r) => r + 1)
  }

  return (
    <Layout>
      <div className={`welcome ${done ? 'intro-done' : ''}`}>
        <div className="intro-head">
          <button className="welcome-logo" ref={logoRef} onClick={replayIntro} aria-label="Play the intro again">
            <Icon name="replay" size="3.5rem" className="welcome-mark" />
          </button>
          <h1 tabIndex={-1} className="intro-title">
            Replay
          </h1>
        </div>
        <div className="intro-body">
          <div>
            <ol className="tagline">
              <li className={shown >= 1 ? 'show' : ''}>
                <span className="tagline-num">1.</span> Send a video
              </li>
              <li className={shown >= 2 ? 'show' : ''}>
                <span className="tagline-num">2.</span> Get feedback from a verified coach
              </li>
            </ol>
            <p className={`tagline-final ${shown >= 3 ? 'show' : ''}`}>
              <em className="draw">Get better.</em>
            </p>
          </div>
          <div className={`intro-scene ${done ? 'gone' : ''}`}>
            <BallScene key={run} onStep={onStep} onRewind={pressLogo} onDone={onDone} />
          </div>
        </div>
      </div>
      <h2 className="section-title">Who's using Replay?</h2>
      <div className="role-grid">
        <button className="role-card" onClick={() => go('/athlete')}>
          <strong>I'm an athlete</strong>
          <span className="muted">Get feedback on my skills</span>
        </button>
        <button className="role-card" onClick={() => go('/parent')}>
          <strong>I'm a parent or guardian</strong>
          <span className="muted">Approve videos and see feedback</span>
        </button>
        <button className="role-card" onClick={() => go('/coach')}>
          <strong>I'm a coach</strong>
          <span className="muted">Apply or give feedback</span>
        </button>
      </div>
      <button
        className="link-btn center"
        onClick={() => {
          dispatch({ type: 'reset' })
          go('/')
        }}
      >
        Reset prototype data (use between test sessions)
      </button>
    </Layout>
  )
}

export function Settings() {
  const { state, dispatch } = useStore()
  const { textSize } = state.settings
  return (
    <Layout title="Display settings" back={true}>
      <fieldset className="fb-part">
        <legend>Text size</legend>
        <div className="choices row" role="radiogroup" aria-label="Text size">
          {[
            ['normal', 'Normal'],
            ['large', 'Large'],
            ['xlarge', 'Extra large'],
          ].map(([v, l]) => (
            <button
              key={v}
              role="radio"
              aria-checked={textSize === v}
              className={`choice ${textSize === v ? 'selected' : ''} size-${v}`}
              onClick={() => dispatch({ type: 'settings', settings: { textSize: v } })}
            >
              {l}
              {textSize === v && <Icon name="check" className="check" />}
            </button>
          ))}
        </div>
      </fieldset>
      <p className="muted">Feedback pages also have a "Read it to me" button.</p>
    </Layout>
  )
}

export function Privacy() {
  const [reported, setReported] = useState(false)
  return (
    <Layout title="Privacy & safety" back={true}>
      <h2 className="section-title">Privacy and safety rules</h2>
      <ul className="rules">
        {PRIVACY_RULES.map((r) => (
          <li key={r}>
            {r}
          </li>
        ))}
      </ul>
      <h2 className="section-title">Coach Code of Conduct</h2>
      <ul className="rules">
        {CODE_OF_CONDUCT.map((r) => (
          <li key={r}>
            {r}
          </li>
        ))}
      </ul>
      <h2 className="section-title">Report a coach</h2>
      <p>Athletes and parents can report a coach at any time. Every report starts a review by the Replay team.</p>
      {reported ? (
        <p className="ok" role="status">
          <Icon name="check" /> Thanks. The Replay team will review this.
        </p>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setReported(true)
          }}
        >
          <label className="field">
            What happened?
            <textarea rows={3} required />
          </label>
          <button className="btn secondary" type="submit">
            Send report
          </button>
        </form>
      )}
    </Layout>
  )
}
