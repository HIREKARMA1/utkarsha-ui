export const YOGA_CENTRE = {
  name: 'Palur Yoga Centre',
  block: 'Rangeilunda',
}

export const YOGA_TODAY_SESSION = {
  label: 'Today',
  date: 'Thursday, 3 Dec',
  session: 'Morning session',
  time: '5:30 AM',
  status: 'Pending' as const,
}

export const YOGA_WEEK_DAYS = [
  { key: 'M', label: 'M', state: 'done' as const },
  { key: 'T1', label: 'T', state: 'done' as const },
  { key: 'W', label: 'W', state: 'done' as const },
  { key: 'T2', label: 'T', state: 'today' as const },
  { key: 'F', label: 'F', state: 'upcoming' as const },
  { key: 'S1', label: 'S', state: 'upcoming' as const },
  { key: 'S2', label: 'S', state: 'upcoming' as const },
]

export const YOGA_WEEK_STATS = [
  { label: 'Sessions', value: '24', tone: 'teal' },
  { label: 'Avg. present', value: '38', tone: 'blue' },
  { label: 'Registered', value: '86', tone: 'green' },
] as const

export const YOGA_PARTICIPANTS = [
  {
    id: 'p1',
    name: 'Smt. Kamala Behera',
    meta: '58 · F',
    initials: 'KB',
    tone: 'bg-mint text-mint-foreground',
    streak: [1, 1, 1, 1, 1, 0, 1],
    status: 'Regular' as const,
  },
  {
    id: 'p2',
    name: 'Sri Ramesh Nayak',
    meta: '62 · M',
    initials: 'RN',
    tone: 'bg-sky-100 text-sky-700',
    streak: [1, 1, 0, 1, 1, 1, 0],
    status: 'Regular' as const,
  },
  {
    id: 'p3',
    name: 'Smt. Latika Sahu',
    meta: '55 · F',
    initials: 'LS',
    tone: 'bg-amber-100 text-amber-700',
    streak: [1, 0, 0, 1, 0, 0, 1],
    status: 'At risk' as const,
  },
  {
    id: 'p4',
    name: 'Sri Bikash Pradhan',
    meta: '49 · M',
    initials: 'BP',
    tone: 'bg-violet-100 text-violet-700',
    streak: [1, 1, 1, 1, 0, 1, 1],
    status: 'Regular' as const,
  },
  {
    id: 'p5',
    name: 'Smt. Minati Das',
    meta: '61 · F',
    initials: 'MD',
    tone: 'bg-rose-100 text-rose-700',
    streak: [0, 1, 0, 0, 1, 0, 0],
    status: 'At risk' as const,
  },
]

export const YOGA_REPORT_HISTORY = [
  {
    id: 'h1',
    date: '2 Dec',
    summary: '38 present · 3 photos',
    status: 'Approved' as const,
  },
  {
    id: 'h2',
    date: '1 Dec',
    summary: '35 present · 2 photos',
    status: 'Approved' as const,
  },
  {
    id: 'h3',
    date: '30 Nov',
    summary: '29 present · 1 photo',
    status: 'Returned' as const,
  },
]

export const YOGA_PHOTO_SLOTS = [
  { id: 'ph1', filled: true, label: 'Session start' },
  { id: 'ph2', filled: true, label: 'Group pose' },
  { id: 'ph3', filled: false, label: 'Add' },
  { id: 'ph4', filled: false, label: 'Add' },
]
