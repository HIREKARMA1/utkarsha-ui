import { daysAgoIso } from '@/features/src-work/dates'
import { CURRENT_TEACHER } from '@/features/teacher/dashboard-data'
import type {
  TeacherAttendanceMark,
  TeacherClass,
  TeacherDailyReport,
  TeacherStudent,
} from '@/features/teacher/types'
import { classSchedule, formatTime } from '@/features/teacher/teacher-ui'

export { CURRENT_TEACHER }

export const SEED_CLASSES: TeacherClass[] = [
  {
    id: 'tc-1',
    name: 'Math Bridge 7',
    subject: 'Mathematics',
    startTime: '17:00',
    days: 'Mon – Sat',
    venue: 'Aryapalli Tuition Room',
    block: 'Chilika',
    status: 'Active',
  },
  {
    id: 'tc-2',
    name: 'Literacy Lab',
    subject: 'Language',
    startTime: '15:30',
    days: 'Mon – Fri',
    venue: 'Venkatraipur Centre',
    block: 'Chilika',
    status: 'Active',
  },
  {
    id: 'tc-3',
    name: 'Weekend Science',
    subject: 'Science',
    startTime: '10:00',
    days: 'Sat',
    venue: 'School lab',
    block: 'Tangi',
    status: 'Active',
  },
]

const PEOPLE: Array<[string, string, string, string]> = [
  ['Rohan Das', 'tc-1', 'Suresh Das', '9876511101'],
  ['Asha Kumari', 'tc-1', 'Meena Kumari', '9876511102'],
  ['Nikita Sahu', 'tc-2', 'Rabi Sahu', '9876511103'],
  ['Manas Rout', 'tc-2', 'Lata Rout', '9876511104'],
  ['Isha Nayak', 'tc-3', 'Pradeep Nayak', '9876511105'],
  ['Priya Behera', 'tc-1', 'Anil Behera', '9876511106'],
  ['Sourav Jena', 'tc-2', 'Kabita Jena', '9876511107'],
  ['Ananya Swain', 'tc-1', 'Bikash Swain', '9876511108'],
]

/** Students who skip more often. */
const IRREGULAR = new Set(['ts-3', 'ts-7'])

const PHOTO_URL =
  'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=70'

export function seedStudents(): TeacherStudent[] {
  return PEOPLE.map(([name, classId, guardian, phone], index) => ({
    id: `ts-${index + 1}`,
    name,
    classId,
    guardian,
    phone,
    joinedOn: daysAgoIso(index === 7 ? 3 : 40 + index * 5),
    note: index === 2 ? 'Needs reading support at home' : '',
    status: 'Active' as const,
  }))
}

function isSunday(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).getDay() === 0
}

function runsOnIso(cls: TeacherClass, iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][
    new Date(y, m - 1, d).getDay()
  ]
  if (cls.days.includes('Mon – Sat') || cls.days.includes('Mon–Sat')) return day !== 'Sun'
  if (cls.days.includes('Mon – Fri') || cls.days.includes('Mon–Fri'))
    return day !== 'Sat' && day !== 'Sun'
  return cls.days.includes(day.slice(0, 3)) || cls.days === 'Sat'
}

export function seedHistory(students: TeacherStudent[]) {
  const attendance: TeacherAttendanceMark[] = []
  const reports: TeacherDailyReport[] = []
  let counter = 2000

  for (let ago = 12; ago >= 1; ago -= 1) {
    const date = daysAgoIso(ago)
    if (isSunday(date)) continue
    const dayClasses = SEED_CLASSES.filter(
      (c) => c.status === 'Active' && runsOnIso(c, date),
    )
    if (!dayClasses.length) continue

    const sessions = dayClasses.map((c) => {
      const enrolledIds = students
        .filter((s) => s.classId === c.id && s.joinedOn <= date && s.status === 'Active')
        .map((s) => s.id)
      const presentIds = enrolledIds.filter(
        (id, i) => !(IRREGULAR.has(id) ? (ago + i) % 3 !== 0 : (ago + i) % 7 === 0),
      )
      const markId = `ta-${date}-${c.id}`
      attendance.push({
        id: markId,
        classId: c.id,
        className: c.name,
        date,
        enrolledIds,
        presentIds,
        photoUrl: PHOTO_URL,
        photoStatus: ago <= 1 ? 'Pending' : 'Verified',
        notes: '',
        submittedAt: '17:20',
      })
      return {
        classId: c.id,
        className: c.name,
        subject: c.subject,
        time: classSchedule(c),
        enrolledIds,
        presentIds,
        notes: '',
        photoUrl: PHOTO_URL,
      }
    })

    const returned = ago === 5
    counter += 1
    reports.push({
      id: `tr-${date}`,
      reportId: `TR-${counter}`,
      teacherId: CURRENT_TEACHER.id,
      date,
      submittedAt: '18:05',
      sessions,
      summary:
        'Completed planned lessons. Revision for weaker students and homework follow-up done.',
      challenges:
        ago % 4 === 0 ? 'Two students arrived late due to village transport.' : '',
      nextPlan: 'Continue unit revision and call guardians of irregular students.',
      status: ago <= 1 ? 'Submitted' : returned ? 'Returned' : 'Approved',
      adminNote: returned
        ? 'Class photo is unclear. Please retake and resubmit.'
        : ago > 1
          ? 'Verified with photo.'
          : undefined,
    })
  }

  return { attendance, reports }
}

export function formatClassTimeLabel(startTime: string) {
  return formatTime(startTime)
}
