import { useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon.jsx'
import Layout from '../components/Layout.jsx'
import { COACHES, FILMING_GUIDE, SPORTS } from '../data.js'
import { go, setVideoUrl, today, useStore } from '../store.jsx'

const TOTAL = 10

function Choice({ name, options, value, onChange }) {
  return (
    <div className="choices" role="radiogroup" aria-label={name}>
      {options.map((o) => {
        const val = typeof o === 'string' ? o : o.value
        const label = typeof o === 'string' ? o : o.label
        const selected = value === val
        return (
          <button
            key={val}
            type="button"
            role="radio"
            aria-checked={selected}
            className={`choice ${selected ? 'selected' : ''}`}
            onClick={() => onChange(val)}
          >
            <span>{label}</span>
            {selected && (
              <Icon name="check" className="check" />
            )}
          </button>
        )
      })}
    </div>
  )
}

export default function Submit() {
  const { dispatch } = useStore()
  const [step, setStep] = useState(1)
  const [a, setA] = useState({
    sport: '',
    skill: '',
    otherSkill: '',
    where: '',
    lookAt: '',
    experience: '',
    howIPlay: '',
    isFollowUp: '',
    drill: '',
    times: '',
    fileName: '',
    videoUrl: '',
    coachId: '',
    parentHere: '',
    parentName: '',
    parentAgree: false,
  })
  const [coachFilter, setCoachFilter] = useState({ minYears: 0, adaptive: false })
  const set = (patch) => setA((prev) => ({ ...prev, ...patch }))
  const liveRef = useRef(null)

  useEffect(() => {
    liveRef.current?.focus()
  }, [step])

  const sport = SPORTS[a.sport]
  const skill = sport?.skills.find((s) => s.id === a.skill)
  const skillLabel = a.skill === 'other' ? a.otherSkill || 'Other' : skill?.label

  const canNext = {
    1: !!a.sport,
    2: !!a.skill && (a.skill !== 'other' || a.otherSkill.trim()),
    3: !!a.where,
    4: a.lookAt.trim().length > 0,
    5: !!a.experience,
    6: true,
    7: a.isFollowUp === 'no' || (a.isFollowUp === 'yes' && a.drill.trim() && a.times),
    8: !!a.fileName,
    9: !!a.coachId,
    10: a.parentHere === 'later' || (a.parentHere === 'now' && a.parentName.trim() && a.parentAgree),
  }[step]

  const finish = () => {
    const id = 's' + Date.now()
    if (a.videoUrl) setVideoUrl(id, a.videoUrl)
    dispatch({
      type: 'submit',
      submission: {
        id,
        mine: true,
        sport: a.sport,
        skill: a.skill === 'other' ? a.otherSkill : a.skill,
        where: a.where,
        lookAt: a.lookAt,
        experience: a.experience,
        howIPlay: a.howIPlay,
        followUp: a.isFollowUp === 'yes' ? { drill: a.drill, times: a.times } : null,
        coachId: a.coachId,
        fileName: a.fileName,
        status: a.parentHere === 'now' ? 'with-coach' : 'awaiting-parent',
        feedbackId: null,
        date: today(),
      },
    })
    go(`/athlete/sent/${a.parentHere === 'now' ? 'coach' : 'parent'}`)
  }

  const next = () => (step === TOTAL ? finish() : setStep(step + 1))
  const back = () => (step === 1 ? go('/athlete') : setStep(step - 1))

  const coaches = COACHES.filter(
    (c) =>
      c.sports.includes(a.sport) &&
      (a.skill === 'other' || c.skills.includes(a.skill)) &&
      c.years >= coachFilter.minYears &&
      (!coachFilter.adaptive || c.adaptive),
  )

  const onFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    set({ fileName: file.name, videoUrl: URL.createObjectURL(file) })
  }

  let question
  let body
  switch (step) {
    case 1:
      question = 'What sport is this video for?'
      body = (
        <Choice
          name={question}
          value={a.sport}
          onChange={(v) => set({ sport: v, skill: '', coachId: '' })}
          options={Object.entries(SPORTS).map(([value, s]) => ({ value, label: s.label }))}
        />
      )
      break
    case 2:
      question = 'What skill do you want help with?'
      body = (
        <>
          <Choice
            name={question}
            value={a.skill}
            onChange={(v) => set({ skill: v, coachId: '' })}
            options={[
              ...sport.skills.map((s) => ({ value: s.id, label: s.label })),
              { value: 'other', label: 'Other' },
            ]}
          />
          {a.skill === 'other' && (
            <label className="field">
              What skill?
              <input
                value={a.otherSkill}
                onChange={(e) => set({ otherSkill: e.target.value })}
                placeholder="For example: free throws"
                autoFocus
              />
            </label>
          )}
        </>
      )
      break
    case 3:
      question = 'Where did you film this?'
      body = <Choice name={question} value={a.where} onChange={(v) => set({ where: v })} options={['Practice', 'Game', 'On my own']} />
      break
    case 4:
      question = 'What do you want the coach to look at?'
      body = (
        <label className="field">
          <span className="hint">For example: "My shot keeps going left"</span>
          <textarea
            rows={3}
            value={a.lookAt}
            maxLength={200}
            onChange={(e) => set({ lookAt: e.target.value })}
          />
        </label>
      )
      break
    case 5:
      question = 'How long have you been playing this sport?'
      body = (
        <Choice
          name={question}
          value={a.experience}
          onChange={(v) => set({ experience: v })}
          options={['Less than 1 year', '1-3 years', '3+ years']}
        />
      )
      break
    case 6:
      question = 'Is there anything the coach should know about how you play?'
      body = (
        <>
          <p className="optional-note">
            <strong>This is optional.</strong> Only your coach will see it.
          </p>
          <label className="field">
            <span className="hint">For example: "I'm left-handed" or "I play from my wheelchair"</span>
            <textarea rows={3} value={a.howIPlay} onChange={(e) => set({ howIPlay: e.target.value })} />
          </label>
        </>
      )
      break
    case 7:
      question = 'Is this a follow-up video?'
      body = (
        <>
          <p className="hint">A follow-up is when you already got feedback and practiced the drill.</p>
          <Choice
            name={question}
            value={a.isFollowUp}
            onChange={(v) => set({ isFollowUp: v })}
            options={[
              { value: 'yes', label: 'Yes' },
              { value: 'no', label: 'No, this is my first video for this skill' },
            ]}
          />
          {a.isFollowUp === 'yes' && (
            <div className="sub-questions">
              <label className="field">
                Which drill did you practice?
                <input value={a.drill} onChange={(e) => set({ drill: e.target.value })} placeholder="For example: One-Hand Form Shooting" />
              </label>
              <p className="field-label">About how many times?</p>
              <Choice
                name="About how many times did you practice?"
                value={a.times}
                onChange={(v) => set({ times: v })}
                options={['1-2 times', '3-5 times', 'More than 5 times']}
              />
            </div>
          )}
        </>
      )
      break
    case 8:
      question = 'Upload your video'
      body = (
        <>
          <div className="guide">
            <h3>
              Filming guide
            </h3>
            <ul>
              {FILMING_GUIDE.map((t) => (
                <li key={t}>{t}</li>
              ))}
              {skill?.angle && (
                <li>
                  <strong>Best angle for {skill.label.toLowerCase()}:</strong> {skill.angle}
                </li>
              )}
            </ul>
          </div>
          <label className="upload">
            <input type="file" accept="video/*" onChange={onFile} />
            <Icon name="upload" size="1.6rem" className="upload-icon" />
            <span>{a.fileName ? 'Choose a different video' : 'Choose a video'}</span>
          </label>
          {a.videoUrl && <video className="preview" src={a.videoUrl} controls playsInline aria-label="Your video" />}
          {a.fileName ? (
            <p className="ok" role="status">
              <Icon name="check" /> Added: {a.fileName}
            </p>
          ) : (
            <button type="button" className="link-btn" onClick={() => set({ fileName: 'sample_video.mp4', videoUrl: '' })}>
              No video handy? Use a sample video (prototype only)
            </button>
          )}
        </>
      )
      break
    case 9:
      question = 'Choose your coach'
      body = (
        <>
          <div className="filters">
            <label>
              Experience
              <select value={coachFilter.minYears} onChange={(e) => setCoachFilter({ ...coachFilter, minYears: Number(e.target.value) })}>
                <option value={0}>Any</option>
                <option value={5}>5+ years</option>
                <option value={10}>10+ years</option>
              </select>
            </label>
            <label className="check-label">
              <input
                type="checkbox"
                checked={coachFilter.adaptive}
                onChange={(e) => setCoachFilter({ ...coachFilter, adaptive: e.target.checked })}
              />
              Adaptive sports experience
            </label>
          </div>
          <p className="muted">
            Showing coaches for {sport.label.toLowerCase()} · {skillLabel?.toLowerCase()}
          </p>
          {coaches.length === 0 && <p className="empty">No coaches match. Try changing the filters.</p>}
          <div className="choices" role="radiogroup" aria-label="Coaches">
            {coaches.map((c) => (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={a.coachId === c.id}
                className={`choice coach-choice ${a.coachId === c.id ? 'selected' : ''}`}
                onClick={() => set({ coachId: c.id })}
              >
                <span className="avatar" aria-hidden="true">
                  <Icon name="user" />
                </span>
                <span className="coach-info">
                  <strong>{c.name}</strong> <span className="badge"><Icon name="check" size="0.9em" /> Verified</span>
                  <span className="muted">
                    {c.years} years · {c.levels.join(', ')}
                    {c.adaptive && ' · Adaptive sports'}
                  </span>
                  <span className="bio">{c.bio}</span>
                </span>
                {a.coachId === c.id && (
                  <Icon name="check" className="check" />
                )}
              </button>
            ))}
          </div>
        </>
      )
      break
    case 10:
      question = 'Ask a parent or guardian to approve'
      body = (
        <>
          <p>A parent or guardian has to say OK before your video goes to the coach.</p>
          <div className="summary">
            <h3>Your video</h3>
            <dl>
              <dt>Sport</dt>
              <dd>{sport.label}</dd>
              <dt>Skill</dt>
              <dd>{skillLabel}</dd>
              <dt>Coach should look at</dt>
              <dd>{a.lookAt}</dd>
              <dt>Coach</dt>
              <dd>{COACHES.find((c) => c.id === a.coachId)?.name}</dd>
              <dt>Video</dt>
              <dd>{a.fileName}</dd>
            </dl>
          </div>
          <Choice
            name="Is your parent or guardian with you?"
            value={a.parentHere}
            onChange={(v) => set({ parentHere: v })}
            options={[
              { value: 'now', label: 'My parent or guardian is here' },
              { value: 'later', label: 'Send it to them to approve later' },
            ]}
          />
          {a.parentHere === 'now' && (
            <div className="parent-box">
              <p>
                <strong>Parent or guardian:</strong> please check the video and the summary above.
              </p>
              <label className="field">
                Your name
                <input value={a.parentName} onChange={(e) => set({ parentName: e.target.value })} />
              </label>
              <label className="check-label">
                <input type="checkbox" checked={a.parentAgree} onChange={(e) => set({ parentAgree: e.target.checked })} />I approve sending
                this video to the coach chosen above. Only this coach will see it.
              </label>
            </div>
          )}
        </>
      )
      break
  }

  return (
    <Layout role="athlete">
      <button className="back" onClick={back}>
        <Icon name="back" /> Back
      </button>
      <div className="progress" aria-hidden="true">
        <div className="progress-bar" style={{ width: `${(step / TOTAL) * 100}%` }} />
      </div>
      <p className="step-count">
        Step {step} of {TOTAL}
      </p>
      <h1 tabIndex={-1} ref={liveRef} key={`q${step}`} className="step-title">
        {question}
      </h1>
      <form
        key={step}
        className="step"
        onSubmit={(e) => {
          e.preventDefault()
          if (canNext) next()
        }}
      >
        {body}
        <button className="btn primary big next" type="submit" disabled={!canNext}>
          {step === TOTAL ? (a.parentHere === 'later' ? 'Send to my parent' : 'Send to coach') : step === 6 && !a.howIPlay ? 'Skip' : 'Next'}
        </button>
      </form>
    </Layout>
  )
}
