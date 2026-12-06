import { useEffect } from 'react'
import { useRoute, useStore } from './store.jsx'
import { AthleteFeedback, AthleteHome, NotFound, Progress, Sent } from './screens/Athlete.jsx'
import Submit from './screens/Submit.jsx'
import Parent from './screens/Parent.jsx'
import { CoachApply, CoachApplyDone, CoachHome, CoachInbox, CoachReview } from './screens/Coach.jsx'
import { Privacy, Settings, Welcome } from './screens/Misc.jsx'

function Screen() {
  const [a, b, c] = useRoute()
  const key = [a, b].filter(Boolean).join('/')

  switch (key) {
    case '':
      return <Welcome />
    case 'athlete':
      return <AthleteHome />
    case 'athlete/submit':
      return <Submit />
    case 'athlete/sent':
      return <Sent to={c} />
    case 'athlete/feedback':
      return <AthleteFeedback id={c} />
    case 'athlete/progress':
      return <Progress />
    case 'parent':
      return <Parent />
    case 'coach':
      return <CoachHome />
    case 'coach/apply':
      return c === 'done' ? <CoachApplyDone /> : <CoachApply />
    case 'coach/inbox':
      return <CoachInbox />
    case 'coach/review':
      return <CoachReview id={c} />
    case 'settings':
      return <Settings />
    case 'privacy':
      return <Privacy />
    default:
      return <NotFound />
  }
}

export default function App() {
  const { state } = useStore()
  const { textSize } = state.settings

  useEffect(() => {
    const root = document.documentElement
    root.dataset.textSize = textSize
  }, [textSize])

  return <Screen />
}
