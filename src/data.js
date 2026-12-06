// All content comes from the Replay Design Frameworks document.

export const SPORTS = {
  basketball: {
    label: 'Basketball',
    skills: [
      { id: 'shooting', label: 'Shooting form', angle: 'Film from the front so the coach can see your elbow.' },
      { id: 'dribbling', label: 'Dribbling', angle: 'Film from the side, about 10 feet away.' },
      { id: 'layups', label: 'Layups', angle: 'Film from the side of the hoop.' },
    ],
  },
  soccer: {
    label: 'Soccer',
    skills: [
      { id: 'passing', label: 'Passing', angle: 'Film from the side so the coach can see your plant foot.' },
      { id: 'shooting', label: 'Shooting', angle: 'Film from the side, a few steps behind the ball.' },
      { id: 'first-touch', label: 'First touch', angle: 'Film from the front.' },
    ],
  },
}

// Section 4: Sport-specific focus areas
export const FOCUS_AREAS = {
  'basketball/shooting': [
    'Balance and foot placement',
    'Ball position (shooting pocket)',
    'Elbow alignment',
    'Release and follow-through',
    'Arc',
  ],
  'soccer/passing': [
    'Plant foot placement',
    'Part of the foot used to strike the ball',
    'Body position over the ball',
    'Follow-through',
    'Accuracy and pass speed',
  ],
}

export const COACHES = [
  {
    id: 'c1',
    name: 'Basketball coach',
    sports: ['basketball'],
    skills: ['shooting', 'layups'],
    years: 9,
    levels: ['Youth recreation', 'High school'],
    adaptive: true,
    bio: 'Varsity girls basketball coach. Also coaches a wheelchair basketball youth program.',
  },
  {
    id: 'c2',
    name: 'Basketball coach',
    sports: ['basketball'],
    skills: ['shooting', 'dribbling'],
    years: 4,
    levels: ['Club or travel'],
    adaptive: false,
    bio: 'AAU skills trainer focused on guards ages 10-14.',
  },
  {
    id: 'c3',
    name: 'Soccer coach',
    sports: ['soccer'],
    skills: ['passing', 'first-touch'],
    years: 12,
    levels: ['Club or travel', 'College'],
    adaptive: true,
    bio: 'Former college midfielder. Coaches U10-U14 club teams.',
  },
  {
    id: 'c4',
    name: 'Soccer coach',
    sports: ['soccer'],
    skills: ['shooting', 'passing'],
    years: 6,
    levels: ['Youth recreation', 'High school'],
    adaptive: false,
    bio: 'High school JV coach and youth rec league director.',
  },
]

// Section 3: Example completed feedback
export const SAMPLE_FEEDBACK = {
  id: 'f1',
  coachId: 'c1',
  date: 'Nov 18',
  sport: 'basketball',
  skill: 'shooting',
  videoLabel: 'Shooting form, first video',
  athleteNote: 'My shot keeps going left',
  doingWell: [
    'Your feet are set about shoulder-width apart and you stay balanced through your shot.',
    'Your release is also quick, which will help you in games.',
  ],
  improve: [
    {
      focus: 'Elbow alignment',
      time: '0:04',
      text: 'As you bring the ball up, your shooting elbow drifts out to the side (around 0:04 in your video). This pushes the ball to the left, which matches what you said about your shot.',
    },
  ],
  why: 'When your elbow, wrist, and the ball are lined up with the hoop, the ball travels straight. Keeping your elbow tucked will make your shot more consistent.',
  drill: {
    name: 'One-Hand Form Shooting',
    steps: [
      'Stand about 3 feet in front of the basket',
      'Shoot using only your shooting hand, keeping your elbow under the ball',
      'Hold your follow-through until the ball hits the rim or net',
    ],
    reps: 'Make 10 shots from the front, then 10 from each side. Do this 3 times this week.',
    adapted: 'This drill also works seated, for example from a wheelchair or a chair, focusing on elbow position and follow-through.',
  },
  uploadAgain: 'Film 5 shots from the front so I can see your elbow as you shoot.',
}

export const FOLLOWUP_FEEDBACK = {
  id: 'f2',
  coachId: 'c1',
  date: 'Dec 2',
  sport: 'basketball',
  skill: 'shooting',
  videoLabel: 'Shooting form, follow-up',
  athleteNote: 'I did the one-hand drill 3 times',
  doingWell: [
    'Your elbow stays under the ball now. Look at 0:03, it lines up with the hoop the whole way up.',
    'You held your follow-through on every shot.',
  ],
  improve: [
    {
      focus: 'Arc',
      time: '0:06',
      text: 'Your shot is a bit flat (around 0:06). The ball needs a higher path to drop into the hoop.',
    },
  ],
  why: 'A higher arc gives the ball a bigger target, so more shots go in even when they are a little off.',
  drill: {
    name: 'Rainbow Shots',
    steps: [
      'Stand 5 feet from the basket',
      'Pretend there is a rainbow between you and the hoop',
      'Shoot so the ball goes over the top of the rainbow',
    ],
    reps: '15 shots, 3 times this week.',
    adapted: 'Seated players can move closer to the basket and focus on pushing up, not out.',
  },
  uploadAgain: 'Film 5 shots from the side so I can see how high the ball goes.',
}

// Section 6
export const PRIVACY_RULES = [
  'Your profile is private.',
  'Only the coach you pick can see your video.',
  'A parent or guardian approves your account and every video.',
  'There is no private chat. Coaches only talk to you through feedback.',
  'Your parent or guardian can see all your feedback.',
  'You or your parent can delete videos and info any time.',
]

export const CODE_OF_CONDUCT = [
  'Keep all feedback respectful, positive, and focused on the athlete’s development',
  'Only communicate with athletes through Replay',
  'Never ask for personal contact information or share an athlete’s videos outside the platform',
  'Stay within your area of coaching expertise',
  'Report any safety concerns to the Replay team',
]

export const FILMING_GUIDE = [
  'Keep it between 10 and 60 seconds',
  'Make sure your whole body is in the frame',
  'Use good lighting',
  'Try not to get anyone else’s face in the video',
  'A parent, guardian, or teammate can hold the camera for you',
]

export const coachById = (id) => COACHES.find((c) => c.id === id)
