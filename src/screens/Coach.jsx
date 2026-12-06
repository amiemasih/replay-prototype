import { useRef, useState } from 'react'
import Icon from '../components/Icon.jsx'
import Layout from '../components/Layout.jsx'
import VideoPlayer from '../components/VideoPlayer.jsx'
import { CODE_OF_CONDUCT, COACHES, FOCUS_AREAS, SPORTS } from '../data.js'
import { athleteLabel, getVideoUrl, go, today, useStore } from '../store.jsx'
import { StatusTag, skillName, NotFound } from './Athlete.jsx'

export function CoachHome() {
  const { state } = useStore()
  const app = state.coachApplication
  return (
    <Layout role="coach" title="Hi Coach!">
      <div className="card">
        <h2>New to Replay?</h2>
        {!app && (
          <>
            <p>Coaches must be verified before they can give feedback. Approved coaches get a verified badge.</p>
            <button className="btn primary" onClick={() => go('/coach/apply')}>
              Apply to coach
            </button>
          </>
        )}
        {app?.status === 'review' && (
          <>
            <p>
              <StatusTag status="awaiting-parent" /> Your application is being reviewed. We're checking your references, background
              check, and safety training.
            </p>
            <button className="link-btn" onClick={() => go('/coach/apply/done')}>
              View status
            </button>
          </>
        )}
        {app?.status === 'approved' && (
          <p>
            <span className="badge"><Icon name="check" size="0.9em" /> Verified</span> You're approved! Re-verification is due in one year.
          </p>
        )}
      </div>
      <div className="card">
        <h2>Verified coach</h2>
        <p>Review athlete videos that are waiting for feedback.</p>
        <button className="btn primary" onClick={() => go('/coach/inbox')}>
          Go to my inbox
        </button>
      </div>
    </Layout>
  )
}

const APPLY_SECTIONS = ['Identity', 'Coaching background', 'Youth safety', 'References', 'Sample feedback', 'Adaptive coaching']

export function CoachApply() {
  const { dispatch } = useStore()
  const [section, setSection] = useState(0)
  const [f, setF] = useState({
    name: '',
    email: '',
    phone: '',
    idFile: '',
    photoFile: '',
    sports: [],
    levels: [],
    years: '',
    orgs: '',
    certs: '',
    playing: '',
    bgCheck: false,
    safetyFile: '',
    conduct: false,
    ref1: '',
    ref2: '',
    sampleWell: '',
    sampleImprove: '',
    sampleDrill: '',
    adaptive: '',
    adaptiveDesc: '',
  })
  const set = (patch) => setF((p) => ({ ...p, ...patch }))
  const toggle = (key, val) => set({ [key]: f[key].includes(val) ? f[key].filter((x) => x !== val) : [...f[key], val] })
  const file = (key) => (e) => set({ [key]: e.target.files?.[0]?.name ?? '' })

  const valid = [
    f.name && f.email && f.phone && f.idFile && f.photoFile,
    f.sports.length && f.levels.length && f.years && f.orgs,
    f.bgCheck && f.safetyFile && f.conduct,
    f.ref1 && f.ref2,
    f.sampleWell && f.sampleImprove && f.sampleDrill,
    f.adaptive === 'no' || (f.adaptive === 'yes' && f.adaptiveDesc),
  ][section]

  const submit = () => {
    dispatch({ type: 'coachApplication', application: { ...f, status: 'review' } })
    go('/coach/apply/done')
  }

  const Text = ({ label, k, type = 'text', hint }) => (
    <label className="field">
      {label}
      {hint && <span className="hint">{hint}</span>}
      <input type={type} value={f[k]} onChange={(e) => set({ [k]: e.target.value })} />
    </label>
  )

  let body
  switch (section) {
    case 0:
      body = (
        <>
          {Text({ label: 'Full name', k: 'name' })}
          {Text({ label: 'Email', k: 'email', type: 'email' })}
          {Text({ label: 'Phone number', k: 'phone', type: 'tel' })}
          <label className="field">
            Photo ID
            <span className="hint">Used only to confirm who you are. Never shown publicly.</span>
            <input type="file" accept="image/*,.pdf" onChange={file('idFile')} />
          </label>
          <label className="field">
            Profile photo
            <input type="file" accept="image/*" onChange={file('photoFile')} />
          </label>
        </>
      )
      break
    case 1:
      body = (
        <>
          <fieldset>
            <legend>Which sports do you coach?</legend>
            {Object.entries(SPORTS).map(([id, s]) => (
              <label key={id} className="check-label">
                <input type="checkbox" checked={f.sports.includes(id)} onChange={() => toggle('sports', id)} />
                {s.label}
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>What levels have you coached?</legend>
            {['Youth recreation', 'Club or travel', 'High school', 'College', 'Professional'].map((l) => (
              <label key={l} className="check-label">
                <input type="checkbox" checked={f.levels.includes(l)} onChange={() => toggle('levels', l)} />
                {l}
              </label>
            ))}
          </fieldset>
          {Text({ label: 'Years of coaching experience', k: 'years', type: 'number' })}
          {Text({ label: 'Teams, schools, or organizations you have coached with', k: 'orgs' })}
          {Text({ label: 'Coaching certifications (optional)', k: 'certs', hint: "For example, from a sport's national governing body" })}
          <label className="field">
            Your own playing experience (optional)
            <textarea rows={2} value={f.playing} onChange={(e) => set({ playing: e.target.value })} />
          </label>
        </>
      )
      break
    case 2:
      body = (
        <>
          <label className="check-label">
            <input type="checkbox" checked={f.bgCheck} onChange={(e) => set({ bgCheck: e.target.checked })} />I consent to a background check
          </label>
          <label className="field">
            Proof of youth safety training
            <span className="hint">For example, SafeSport or an equivalent program</span>
            <input type="file" accept="image/*,.pdf" onChange={file('safetyFile')} />
          </label>
          <div className="guide">
            <h3>Replay Coach Code of Conduct</h3>
            <ul>
              {CODE_OF_CONDUCT.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
          <label className="check-label">
            <input type="checkbox" checked={f.conduct} onChange={(e) => set({ conduct: e.target.checked })} />I agree to the Coach Code of
            Conduct
          </label>
        </>
      )
      break
    case 3:
      body = (
        <>
          <p className="hint">Two people who can confirm your coaching experience, such as a club director, athletic director, or head coach.</p>
          {Text({ label: 'Reference 1 (name, role, email)', k: 'ref1' })}
          {Text({ label: 'Reference 2 (name, role, email)', k: 'ref2' })}
        </>
      )
      break
    case 4:
      body = (
        <>
          <p>Watch this sample video and give feedback using the Replay template. We use this to check feedback quality.</p>
          <VideoPlayer label="Sample: 11-year-old, basketball shooting form" />
          <label className="field">
            What they're doing well
            <textarea rows={2} value={f.sampleWell} onChange={(e) => set({ sampleWell: e.target.value })} />
          </label>
          <label className="field">
            What to improve (and why it matters)
            <textarea rows={3} value={f.sampleImprove} onChange={(e) => set({ sampleImprove: e.target.value })} />
          </label>
          <label className="field">
            A drill to try
            <textarea rows={2} value={f.sampleDrill} onChange={(e) => set({ sampleDrill: e.target.value })} />
          </label>
        </>
      )
      break
    case 5:
      body = (
        <>
          <p>Do you have experience coaching differently abled athletes or adaptive sports? (optional)</p>
          <div className="choices" role="radiogroup" aria-label="Adaptive coaching experience">
            {[
              ['yes', 'Yes'],
              ['no', 'No / prefer not to say'],
            ].map(([v, l]) => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={f.adaptive === v}
                className={`choice ${f.adaptive === v ? 'selected' : ''}`}
                onClick={() => set({ adaptive: v })}
              >
                {l}
                {f.adaptive === v && <Icon name="check" className="check" />}
              </button>
            ))}
          </div>
          {f.adaptive === 'yes' && (
            <label className="field">
              Please describe
              <span className="hint">Athletes can find you with the adaptive sports filter.</span>
              <textarea rows={3} value={f.adaptiveDesc} onChange={(e) => set({ adaptiveDesc: e.target.value })} />
            </label>
          )}
        </>
      )
      break
  }

  return (
    <Layout role="coach">
      <button className="back" onClick={() => (section === 0 ? go('/coach') : setSection(section - 1))}>
        <Icon name="back" /> Back
      </button>
      <div className="progress" aria-hidden="true">
        <div className="progress-bar" style={{ width: `${((section + 1) / APPLY_SECTIONS.length) * 100}%` }} />
      </div>
      <p className="step-count">
        Coach application · Part {section + 1} of {APPLY_SECTIONS.length}
      </p>
      <h1 tabIndex={-1} key={`q${section}`} className="step-title">{APPLY_SECTIONS[section]}</h1>
      <form
        key={section}
        className="step"
        onSubmit={(e) => {
          e.preventDefault()
          if (!valid) return
          if (section === APPLY_SECTIONS.length - 1) submit()
          else setSection(section + 1)
        }}
      >
        {body}
        <button className="btn primary big next" type="submit" disabled={!valid}>
          {section === APPLY_SECTIONS.length - 1 ? 'Submit application' : 'Next'}
        </button>
        <button type="button" className="link-btn center" onClick={submit}>
          Prototype: skip to submitted
        </button>
      </form>
    </Layout>
  )
}

export function CoachApplyDone() {
  const { state, dispatch } = useStore()
  const app = state.coachApplication
  const approved = app?.status === 'approved'
  return (
    <Layout role="coach" title={approved ? "You're verified!" : 'Application submitted'} back="/coach">
      <ol className="steps-list">
        <li className="done">
          <Icon name="check" /> Application received
        </li>
        <li className={approved ? 'done' : 'current'}>
          <Icon name={approved ? 'check' : 'circle'} /> References checked
        </li>
        <li className={approved ? 'done' : 'current'}>
          <Icon name={approved ? 'check' : 'circle'} /> Background check and safety training confirmed
        </li>
        <li className={approved ? 'done' : 'current'}>
          <Icon name={approved ? 'check' : 'circle'} /> Sample feedback reviewed
        </li>
        <li className={approved ? 'done' : ''}>
          <Icon name={approved ? 'check' : 'circle'} /> Verified badge added
        </li>
      </ol>
      <p className="muted">Coaches are re-verified every year. Athletes and parents can report a coach at any time, which starts a review.</p>
      {!approved && (
        <button className="link-btn center" onClick={() => dispatch({ type: 'coachApplication', application: { ...app, status: 'approved' } })}>
          Prototype: approve this application
        </button>
      )}
      {approved && (
        <button className="btn primary big" onClick={() => go('/coach/inbox')}>
          Go to my inbox
        </button>
      )}
    </Layout>
  )
}

export function CoachInbox() {
  const { state } = useStore()
  const [coachId, setCoachId] = useState('c1')
  const mine = state.submissions.filter((s) => s.coachId === coachId && s.status !== 'awaiting-parent').slice().reverse()
  const todo = mine.filter((s) => s.status === 'with-coach')
  const done = mine.filter((s) => s.status === 'feedback')

  const Item = ({ s }) => (
    <li>
      <button className="list-item" onClick={() => go(s.status === 'with-coach' ? `/coach/review/${s.id}` : `/athlete/feedback/${s.feedbackId}`)}>
        <span className="list-main">
          <strong>
            {athleteLabel(s, state)} · {skillName(s.sport, s.skill)}
            {s.followUp && ' (follow-up)'}
          </strong>
          <span className="muted">
            {s.date} · "{s.lookAt}"
          </span>
        </span>
        <StatusTag status={s.status} />
      </button>
    </li>
  )

  return (
    <Layout role="coach" title="Inbox" back="/coach">
      <label className="field inline prototype-note">
        Prototype: signed in as
        <select value={coachId} onChange={(e) => setCoachId(e.target.value)}>
          {COACHES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} · {c.years} years
            </option>
          ))}
        </select>
      </label>
      <h2 className="section-title">Needs feedback ({todo.length})</h2>
      {todo.length === 0 && <p className="empty">You're all caught up.</p>}
      <ul className="list">
        {todo.map((s) => (
          <Item key={s.id} s={s} />
        ))}
      </ul>
      <h2 className="section-title">Sent</h2>
      <ul className="list">
        {done.map((s) => (
          <Item key={s.id} s={s} />
        ))}
      </ul>
    </Layout>
  )
}

const wordCount = (...parts) => parts.join(' ').trim().split(/\s+/).filter(Boolean).length

export function CoachReview({ id }) {
  const { state, dispatch } = useStore()
  const sub = state.submissions.find((s) => s.id === id)
  const videoRef = useRef(null)
  const [well, setWell] = useState([''])
  const [improve, setImprove] = useState([{ focus: '', time: '', text: '' }])
  const [why, setWhy] = useState('')
  const [drill, setDrill] = useState({ name: '', steps: '', reps: '', adapted: '' })
  const [uploadAgain, setUploadAgain] = useState('')
  const [voiceOver, setVoiceOver] = useState(false)
  const [captions, setCaptions] = useState('')
  const [tried, setTried] = useState(false)

  if (!sub) return <NotFound />
  const focusList = FOCUS_AREAS[`${sub.sport}/${sub.skill}`] ?? ['Technique', 'Footwork', 'Body position', 'Follow-through']
  const videoUrl = getVideoUrl(sub.id)

  const words = wordCount(...well, ...improve.map((i) => i.text), why, drill.name, drill.steps, drill.reps, uploadAgain)
  const missing = []
  if (!well.some((w) => w.trim())) missing.push("What they're doing well")
  if (!improve.every((i) => i.focus && i.text.trim())) missing.push('What to improve (pick a focus area and explain)')
  if (!why.trim()) missing.push('Why it matters')
  if (!drill.name.trim() || !drill.steps.trim() || !drill.reps.trim()) missing.push('Drill name, steps, and reps')
  if (!uploadAgain.trim()) missing.push('Upload again')
  if (voiceOver && !captions.trim()) missing.push('Captions for your voice-over')

  const stampTime = (idx) => {
    const t = videoRef.current?.currentTime ?? 0
    const mm = Math.floor(t / 60)
    const ss = String(Math.floor(t % 60)).padStart(2, '0')
    setImprove(improve.map((x, i) => (i === idx ? { ...x, time: `${mm}:${ss}` } : x)))
  }

  const send = (e) => {
    e.preventDefault()
    setTried(true)
    if (missing.length) return
    const fbId = 'f' + Date.now()
    dispatch({
      type: 'feedback',
      feedback: {
        id: fbId,
        submissionId: sub.id,
        coachId: sub.coachId,
        date: today(),
        videoLabel: `${skillName(sub.sport, sub.skill)} video`,
        doingWell: well.filter((w) => w.trim()),
        improve: improve.map((i) => ({ ...i, time: i.time.trim() })),
        why,
        drill: {
          name: drill.name,
          steps: drill.steps.split('\n').map((s) => s.trim()).filter(Boolean),
          reps: drill.reps,
          adapted: drill.adapted.trim(),
        },
        uploadAgain,
        captions: voiceOver ? captions : '',
      },
    })
    go('/coach/inbox')
  }

  const useSample = () => {
    setWell([
      'Your feet are set about shoulder-width apart and you stay balanced through your shot.',
      'Your release is also quick, which will help you in games.',
    ])
    setImprove([
      {
        focus: focusList.includes('Elbow alignment') ? 'Elbow alignment' : focusList[0],
        time: '0:04',
        text: 'As you bring the ball up, your shooting elbow drifts out to the side. This pushes the ball to the left.',
      },
    ])
    setWhy('When your elbow, wrist, and the ball are lined up with the hoop, the ball travels straight.')
    setDrill({
      name: 'One-Hand Form Shooting',
      steps: 'Stand about 3 feet in front of the basket\nShoot using only your shooting hand, keeping your elbow under the ball\nHold your follow-through until the ball hits the rim or net',
      reps: 'Make 10 shots from the front, then 10 from each side. Do this 3 times this week.',
      adapted: 'This drill also works seated, focusing on elbow position and follow-through.',
    })
    setUploadAgain('Film 5 shots from the front so I can see your elbow as you shoot.')
  }

  return (
    <Layout role="coach" title={`Feedback for ${athleteLabel(sub, state)}`} back="/coach/inbox">
      <div className="card info">
        <dl>
          <dt>Skill</dt>
          <dd>
            {SPORTS[sub.sport]?.label} · {skillName(sub.sport, sub.skill)}
          </dd>
          <dt>Wants you to look at</dt>
          <dd>"{sub.lookAt}"</dd>
          <dt>Filmed at</dt>
          <dd>{sub.where}</dd>
          <dt>Playing for</dt>
          <dd>{sub.experience}</dd>
          {sub.howIPlay && (
            <>
              <dt>How they play</dt>
              <dd>"{sub.howIPlay}"</dd>
            </>
          )}
          {sub.followUp && (
            <>
              <dt>Follow-up</dt>
              <dd>
                Practiced {sub.followUp.drill}, {sub.followUp.times}
              </dd>
            </>
          )}
        </dl>
      </div>
      <VideoPlayer ref={videoRef} src={videoUrl} label={`${athleteLabel(sub, state)}'s video: ${sub.fileName}`} />

      <details className="guide">
        <summary>Guidelines for coaches</summary>
        <ul>
          <li>Use simple, age-appropriate language</li>
          <li>Be specific: point to a moment in the video</li>
          <li>Focus on one or two things at a time</li>
          <li>Give feedback based on how the athlete actually plays</li>
          <li>Never compare the athlete to other athletes</li>
          <li>Keep written feedback under about 200 words</li>
        </ul>
      </details>
      <button type="button" className="link-btn" onClick={useSample}>
        Prototype: fill with sample feedback
      </button>

      <form className="composer" onSubmit={send}>
        <fieldset className="fb-part">
          <legend>
            <span className="num" aria-hidden="true">1</span> What they're doing well (1-2 points)
          </legend>
          {well.map((w, i) => (
            <textarea
              key={i}
              rows={2}
              aria-label={`Doing well, point ${i + 1}`}
              value={w}
              onChange={(e) => setWell(well.map((x, j) => (j === i ? e.target.value : x)))}
            />
          ))}
          {well.length < 2 && (
            <button type="button" className="link-btn" onClick={() => setWell([...well, ''])}>
              + Add a second point
            </button>
          )}
        </fieldset>

        <fieldset className="fb-part">
          <legend>
            <span className="num" aria-hidden="true">2</span> What to improve (no more than 2)
          </legend>
          {improve.map((imp, i) => (
            <div key={i} className="improve-edit">
              <label className="field">
                Focus area
                <select
                  value={imp.focus}
                  onChange={(e) => setImprove(improve.map((x, j) => (j === i ? { ...x, focus: e.target.value } : x)))}
                >
                  <option value="">Choose a focus area…</option>
                  {focusList.map((fa) => (
                    <option key={fa}>{fa}</option>
                  ))}
                </select>
              </label>
              <div className="row">
                <label className="field inline">
                  Timestamp
                  <input
                    className="time-input"
                    placeholder="0:04"
                    value={imp.time}
                    onChange={(e) => setImprove(improve.map((x, j) => (j === i ? { ...x, time: e.target.value } : x)))}
                  />
                </label>
                {videoUrl && (
                  <button type="button" className="btn secondary small" onClick={() => stampTime(i)}>
                    Use current video time
                  </button>
                )}
              </div>
              <label className="field">
                What you see in the video
                <textarea
                  rows={3}
                  value={imp.text}
                  onChange={(e) => setImprove(improve.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))}
                />
              </label>
              {improve.length > 1 && (
                <button type="button" className="link-btn danger" onClick={() => setImprove(improve.filter((_, j) => j !== i))}>
                  Remove
                </button>
              )}
            </div>
          ))}
          {improve.length < 2 && (
            <button type="button" className="link-btn" onClick={() => setImprove([...improve, { focus: '', time: '', text: '' }])}>
              + Add a second focus area
            </button>
          )}
        </fieldset>

        <fieldset className="fb-part">
          <legend>
            <span className="num" aria-hidden="true">3</span> Why it matters
          </legend>
          <textarea rows={2} aria-label="Why it matters" value={why} onChange={(e) => setWhy(e.target.value)} />
        </fieldset>

        <fieldset className="fb-part">
          <legend>
            <span className="num" aria-hidden="true">4</span> Try this drill
          </legend>
          <label className="field">
            Drill name
            <input value={drill.name} onChange={(e) => setDrill({ ...drill, name: e.target.value })} />
          </label>
          <label className="field">
            Steps <span className="hint">One step per line</span>
            <textarea rows={3} value={drill.steps} onChange={(e) => setDrill({ ...drill, steps: e.target.value })} />
          </label>
          <label className="field">
            How many reps and how often
            <input value={drill.reps} onChange={(e) => setDrill({ ...drill, reps: e.target.value })} />
          </label>
          <label className="field">
            Adapted version (optional)
            <span className="hint">For different abilities or equipment</span>
            <textarea rows={2} value={drill.adapted} onChange={(e) => setDrill({ ...drill, adapted: e.target.value })} />
          </label>
        </fieldset>

        <fieldset className="fb-part">
          <legend>
            <span className="num" aria-hidden="true">5</span> Upload again
          </legend>
          <textarea
            rows={2}
            aria-label="What to show in the next video"
            placeholder="What should they show in their next video?"
            value={uploadAgain}
            onChange={(e) => setUploadAgain(e.target.value)}
          />
        </fieldset>

        <fieldset className="fb-part">
          <legend>Voice-over (optional)</legend>
          <label className="check-label">
            <input type="checkbox" checked={voiceOver} onChange={(e) => setVoiceOver(e.target.checked)} />
            Add a recorded voice-over
          </label>
          {voiceOver && (
            <label className="field">
              Captions (required for voice-overs)
              <textarea rows={3} value={captions} onChange={(e) => setCaptions(e.target.value)} />
            </label>
          )}
        </fieldset>

        <p className={`word-count ${words > 200 ? 'over' : ''}`} aria-live="polite">
          {words > 200 && <Icon name="alert" /> }
          {words} / about 200 words{words > 200 && ': try to shorten your feedback'}
        </p>

        {tried && missing.length > 0 && (
          <div className="error-box" role="alert">
            <strong>Please finish these parts:</strong>
            <ul>
              {missing.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        )}

        <button className="btn primary big" type="submit">
          Send feedback to {athleteLabel(sub, state)}
        </button>
      </form>
    </Layout>
  )
}
