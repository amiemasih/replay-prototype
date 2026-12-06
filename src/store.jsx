import { createContext, useContext, useEffect, useReducer, useState } from 'react'
import { SAMPLE_FEEDBACK, FOLLOWUP_FEEDBACK } from './data.js'

const STORAGE_KEY = 'replay-prototype-v2'

// Video files can't be saved to localStorage, so blob URLs live in memory only.
const videoUrls = new Map()
export const setVideoUrl = (id, url) => videoUrls.set(id, url)
export const getVideoUrl = (id) => videoUrls.get(id)

const initialState = () => ({
  athleteName: '', // the tester types their own name on the athlete home screen
  settings: { textSize: 'normal' },
  coachApplication: null, // { status: 'review' | 'approved', ...answers }
  submissions: [
    {
      id: 's1',
      mine: true,
      sport: 'basketball',
      skill: 'shooting',
      where: 'On my own',
      lookAt: 'My shot keeps going left',
      experience: '1-3 years',
      howIPlay: '',
      followUp: null,
      coachId: 'c1',
      fileName: 'shooting_nov.mp4',
      status: 'feedback',
      feedbackId: 'f1',
      date: 'Nov 15',
    },
    {
      id: 's2',
      mine: true,
      sport: 'basketball',
      skill: 'shooting',
      where: 'Practice',
      lookAt: 'Is my elbow better?',
      experience: '1-3 years',
      howIPlay: '',
      followUp: { drill: 'One-Hand Form Shooting', times: '3 times' },
      coachId: 'c1',
      fileName: 'shooting_dec.mp4',
      status: 'feedback',
      feedbackId: 'f2',
      date: 'Nov 30',
    },
    {
      id: 's3',
      athlete: 'Another athlete',
      sport: 'basketball',
      skill: 'shooting',
      where: 'Practice',
      lookAt: 'My shot is short a lot',
      experience: 'Less than 1 year',
      howIPlay: 'I play from my wheelchair',
      followUp: null,
      coachId: 'c1',
      fileName: 'ava_shot.mov',
      status: 'with-coach',
      feedbackId: null,
      date: 'Dec 4',
    },
  ],
  feedback: {
    f1: { ...SAMPLE_FEEDBACK, submissionId: 's1' },
    f2: { ...FOLLOWUP_FEEDBACK, submissionId: 's2' },
  },
})

function reducer(state, action) {
  switch (action.type) {
    case 'name':
      return { ...state, athleteName: action.name }
    case 'settings':
      return { ...state, settings: { ...state.settings, ...action.settings } }
    case 'submit':
      return { ...state, submissions: [...state.submissions, action.submission] }
    case 'approve':
      return {
        ...state,
        submissions: state.submissions.map((s) =>
          s.id === action.id ? { ...s, status: 'with-coach' } : s,
        ),
      }
    case 'decline':
    case 'delete': {
      const sub = state.submissions.find((s) => s.id === action.id)
      const feedback = { ...state.feedback }
      if (sub?.feedbackId) delete feedback[sub.feedbackId]
      return { ...state, submissions: state.submissions.filter((s) => s.id !== action.id), feedback }
    }
    case 'feedback': {
      const fb = action.feedback
      return {
        ...state,
        feedback: { ...state.feedback, [fb.id]: fb },
        submissions: state.submissions.map((s) =>
          s.id === fb.submissionId ? { ...s, status: 'feedback', feedbackId: fb.id } : s,
        ),
      }
    }
    case 'coachApplication':
      return { ...state, coachApplication: action.application }
    case 'reset':
      return initialState()
    default:
      return state
  }
}

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) return JSON.parse(saved)
    } catch {
      /* ignore broken storage */
    }
    return initialState()
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  return <StoreContext.Provider value={{ state, dispatch }}>{children}</StoreContext.Provider>
}

export const useStore = () => useContext(StoreContext)

// The name shown for a submission: the tester's own name for their videos.
export const athleteLabel = (sub, state) => (sub?.mine ? state.athleteName || 'Your athlete' : sub?.athlete)

// Tiny hash router: #/athlete/feedback/f1 -> ['athlete', 'feedback', 'f1']
export function useRoute() {
  const read = () => window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  const [parts, setParts] = useState(read)
  useEffect(() => {
    const onChange = () => {
      setParts(read())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return parts
}

export const go = (path) => {
  window.location.hash = path
}

export const today = () =>
  new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
