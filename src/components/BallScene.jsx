import { useEffect, useRef } from 'react'
import { BALL_FACES } from './ballShape.js'

// Welcome-page animation, seen from above (a bird's-eye view of the pitch):
//   1. The first shot goes wide of the post, bounces twice and rolls away ("MISS").
//   2. Replay: the logo spins (onRewind) and the whole miss plays backwards.
//   3. The second shot curls slightly into the goal ("GOAL"), the net bulges,
//      and the ball bounces three times in the net, lower each time.
// It plays once. onStep(name) reports each part ('miss', 'rewind', 'goal') so the
// page can show matching text. After the ball has bounced three times and stopped
// in the net, it calls onDone (the welcome page then fades the scene away).
// Height off the ground is shown by the ball lifting away from its shadow and
// growing a little. The ball always stays round.

const R = 11 // ball radius
const SPOT = { x: 60, y: 60 } // kick spot

// Goal at the right: goal line, two posts, net behind.
const GOAL_X = 330
const POST_TOP = 40
const POST_BOTTOM = 80
const NET_DEPTH = 28

const SHOTS = {
  miss: {
    path: `M ${SPOT.x} ${SPOT.y} Q 200 54 342 20`, // drifts wide of the top post
    flightMs: 1150,
    height: 30, // highest point of the flight
    spin: 1,
    bounces: [
      { dx: 16, dy: -5, h: 12, ms: 380 },
      { dx: 11, dy: -3, h: 5, ms: 260 },
    ],
    roll: { dx: 70, dy: -18, ms: 650 },
  },
  goal: {
    path: `M ${SPOT.x} ${SPOT.y} Q 220 36 338 58`, // a slight curl into the goal
    flightMs: 1150,
    height: 24,
    spin: 1.6,
    bounces: [
      { dx: 3, dy: 0, h: 10, ms: 360 },
      { dx: 2.5, dy: 0, h: 4, ms: 250 },
      { dx: 1.5, dy: 0, h: 1.5, ms: 170 },
    ],
  },
}
for (const s of Object.values(SHOTS)) {
  s.ms = s.flightMs + s.bounces.reduce((sum, b) => sum + b.ms, 0) + (s.roll?.ms ?? 0)
}

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeOut = (t) => 1 - Math.pow(1 - t, 1.4)
const one = () => 1
const zero = () => 0
const linear = (t) => t

// The story. `at` turns time within the step (0 → 1) into how far through the
// shot the ball is (0 = kick spot, 1 = where the shot ends).
const STEPS = [
  { name: 'miss', ms: SHOTS.miss.ms, shot: 'miss', at: linear },
  { name: 'missed', ms: 700, shot: 'miss', at: one },
  { name: 'rewind', ms: 1800, shot: 'miss', at: (t) => 1 - easeInOut(t) },
  { name: 'aim', ms: 600, shot: 'goal', at: zero },
  { name: 'goal', ms: SHOTS.goal.ms, shot: 'goal', at: linear },
  { name: 'scored', ms: 1100, shot: 'goal', at: one },
]
const TOTAL = STEPS.reduce((sum, s) => sum + s.ms, 0)

// Net mesh inside the goal
const NET_LINES = []
for (let x = GOAL_X + 6; x < GOAL_X + NET_DEPTH; x += 6) NET_LINES.push([x, POST_TOP, x, POST_BOTTOM])
for (let y = POST_TOP + 6; y < POST_BOTTOM; y += 6) NET_LINES.push([GOAL_X, y, GOAL_X + NET_DEPTH, y])

export default function BallScene({ onStep, onRewind, onDone }) {
  const pathRef = useRef(null)
  const trailRef = useRef(null)
  const ballRef = useRef(null)
  const shadowRef = useRef(null)
  const rewindRef = useRef(null)
  const netRef = useRef(null)
  const goalLabelRef = useRef(null)
  const missLabelRef = useRef(null)
  const onRewindRef = useRef(onRewind)
  const onDoneRef = useRef(onDone)
  const onStepRef = useRef(onStep)
  useEffect(() => {
    onRewindRef.current = onRewind
    onDoneRef.current = onDone
    onStepRef.current = onStep
  }, [onRewind, onDone, onStep])

  useEffect(() => {
    const path = pathRef.current
    const trail = trailRef.current
    const ball = ballRef.current
    const shadow = shadowRef.current
    let shotName = ''
    let shot = null
    let len = 0

    const setShot = (name) => {
      if (name === shotName) return
      shotName = name
      shot = SHOTS[name]
      path.setAttribute('d', shot.path)
      trail.setAttribute('d', shot.path)
      trail.classList.toggle('miss', name === 'miss')
      len = path.getTotalLength()
      trail.style.strokeDasharray = `${len} ${len}`
    }

    // Where the ball is (on the ground, and how high) a fraction u through the shot.
    const positionAt = (u) => {
      let ms = u * shot.ms
      if (ms < shot.flightMs) {
        const f = easeOut(ms / shot.flightMs)
        const d = f * len
        const p = path.getPointAtLength(d)
        return { x: p.x, y: p.y, h: 4 * shot.height * f * (1 - f), dist: d, trail: d }
      }
      ms -= shot.flightMs
      let { x, y } = path.getPointAtLength(len)
      let dist = len
      for (const b of shot.bounces) {
        if (ms < b.ms) {
          const k = ms / b.ms
          return { x: x + b.dx * k, y: y + b.dy * k, h: 4 * b.h * k * (1 - k), dist: dist + Math.hypot(b.dx, b.dy) * k, trail: len }
        }
        ms -= b.ms
        x += b.dx
        y += b.dy
        dist += Math.hypot(b.dx, b.dy)
      }
      if (shot.roll) {
        const k = 1 - Math.pow(1 - Math.min(1, ms / shot.roll.ms), 2)
        x += shot.roll.dx * k
        y += shot.roll.dy * k
        dist += Math.hypot(shot.roll.dx, shot.roll.dy) * k
      }
      return { x, y, h: 0, dist, trail: len }
    }

    const place = (u, { rewinding = false, fade = 1 } = {}) => {
      const p = positionAt(u)
      const angle = ((p.dist / R) * shot.spin * 180) / Math.PI // spins with distance travelled
      // Higher = lifted further from the shadow and a little bigger (still round).
      const lift = p.h * 0.45
      const grow = 1 + p.h / 90
      ball.setAttribute('transform', `translate(${p.x - lift * 0.4} ${p.y - lift}) scale(${grow}) rotate(${angle})`)
      ball.style.opacity = fade
      trail.style.strokeDashoffset = `${len - p.trail}`
      trail.style.opacity = fade
      shadow.setAttribute('cx', p.x)
      shadow.setAttribute('cy', p.y + 2)
      shadow.setAttribute('r', R * (1 - Math.min(0.4, p.h / 80)))
      shadow.style.opacity = (0.28 - Math.min(0.15, p.h / 200)) * fade
      rewindRef.current.setAttribute('transform', `translate(${Math.min(p.x, 380)} ${Math.max(p.y - lift, 14) - R * grow - 9})`)
      rewindRef.current.style.opacity = rewinding ? 1 : 0
      return p
    }

    const show = (ref, on) => ref.current.classList.toggle('show', on)

    setShot('miss')
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // No motion: just show the finished goal.
      setShot('goal')
      place(1)
      show(goalLabelRef, true)
      onDoneRef.current?.()
      return
    }

    let frame
    let start
    let current = ''
    let scored = false
    const tick = (now) => {
      start ??= now
      let t = now - start
      if (t >= TOTAL) {
        // Finished: the ball has stopped in the net.
        place(1)
        onDoneRef.current?.()
        return
      }
      let i = 0
      while (t >= STEPS[i].ms) t -= STEPS[i++].ms
      const step = STEPS[i]
      const k = t / step.ms

      if (step.name !== current) {
        current = step.name
        onStepRef.current?.(current)
        if (current === 'missed') show(missLabelRef, true)
        if (current === 'rewind') {
          show(missLabelRef, false)
          onRewindRef.current?.()
        }
      }

      setShot(step.shot)
      const p = place(step.at(k), { rewinding: step.name === 'rewind' })
      // The moment the ball crosses the goal line: net bulges, "GOAL".
      if (step.name === 'goal' && !scored && p.x > GOAL_X) {
        scored = true
        show(goalLabelRef, true)
        netRef.current.classList.add('hit')
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  const s = R / 18 // the ball shape is drawn at radius 18

  return (
    <svg className="ball-scene" viewBox="34 -24 366 144" aria-hidden="true" focusable="false">
      {/* Pitch markings: goal line, penalty box, six-yard box */}
      <g className="pitch">
        <line x1={GOAL_X} y1="2" x2={GOAL_X} y2="118" />
        <polyline points={`${GOAL_X},8 250,8 250,112 ${GOAL_X},112`} />
        <polyline points={`${GOAL_X},28 304,28 304,92 ${GOAL_X},92`} />
        <circle cx="276" cy="60" r="1.8" className="pitch-dot" />
      </g>

      {/* Goal: net and posts */}
      <g ref={netRef} className="goal-net">
        {NET_LINES.map(([x1, y1, x2, y2], i) => (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />
        ))}
        <polyline className="goal-frame" points={`${GOAL_X},${POST_TOP} ${GOAL_X + NET_DEPTH},${POST_TOP} ${GOAL_X + NET_DEPTH},${POST_BOTTOM} ${GOAL_X},${POST_BOTTOM}`} />
      </g>
      <circle className="goal-post" cx={GOAL_X} cy={POST_TOP} r="3.2" />
      <circle className="goal-post" cx={GOAL_X} cy={POST_BOTTOM} r="3.2" />

      <path ref={pathRef} className="ball-path" />
      <path ref={trailRef} className="ball-trail" />
      <circle className="ball-spot" cx={SPOT.x} cy={SPOT.y} r="3" />
      <circle ref={shadowRef} className="ball-shadow" cx={SPOT.x} cy={SPOT.y + 2} r={R} />

      <g ref={ballRef}>
        <g transform={`scale(${s}) translate(-20 -20)`}>
          <circle cx="20" cy="20" r="18" className="ball-fill" />
          {BALL_FACES.map(([kind, points], i) => (
            <polygon key={i} points={points} className={kind === 'p' ? 'ball-patch' : 'ball-panel'} />
          ))}
          <circle cx="20" cy="20" r="18" className="ball-outline" />
        </g>
      </g>

      <text ref={goalLabelRef} className="goal-text goal-big" x={GOAL_X - 20} y="-6" textAnchor="middle">
        GOAL!!
      </text>
      <text ref={missLabelRef} className="goal-text miss" x="372" y="14" textAnchor="middle">
        MISS
      </text>

      <g ref={rewindRef} className="ball-rewind">
        <path d="M -1 -6 L -11 0 L -1 6 Z M 11 -6 L 1 0 L 11 6 Z" />
      </g>
    </svg>
  )
}
