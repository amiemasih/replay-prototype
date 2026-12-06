import { useEffect, useRef } from 'react'
import Icon from './Icon.jsx'
import { go } from '../store.jsx'

const ROLE_LABEL = { athlete: 'Athlete', parent: 'Parent / Guardian', coach: 'Coach' }

export default function Layout({ role, title, back, children }) {
  const headingRef = useRef(null)

  // Move focus to the new page's heading so screen readers announce it.
  useEffect(() => {
    headingRef.current?.focus()
  }, [title])

  return (
    <div className="shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="topbar">
        <a className="logo" href="#/" aria-label="Replay home">
          <Icon name="replay" size="1.6rem" className="logo-mark" />
          Replay
        </a>
        <div className="topbar-right">
          {role && <span className="role-chip">{ROLE_LABEL[role]}</span>}
          <a className="icon-link" href="#/settings" aria-label="Display settings">
            <span aria-hidden="true">Aa</span>
          </a>
        </div>
      </header>

      <main id="main" className="page" key={window.location.hash}>
        {back && (
          <button className="back" onClick={() => (back === true ? history.back() : go(back))}>
            <Icon name="back" /> Back
          </button>
        )}
        {title && (
          <h1 tabIndex={-1} ref={headingRef}>
            {title}
          </h1>
        )}
        {children}
      </main>

      <footer className="footer">
        <a href="#/privacy">Privacy &amp; safety</a>
        <span aria-hidden="true">·</span>
        <span>Prototype for user testing</span>
      </footer>
    </div>
  )
}
