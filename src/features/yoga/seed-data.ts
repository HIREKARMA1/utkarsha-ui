import { daysAgoIso } from '@/features/src-work/dates'
import type {
  YogaClass,
  YogaDailyReport,
  YogaParticipant,
  YogaPhoto,
} from '@/features/yoga/types'
import { classTime } from '@/features/yoga/yoga-ui'

export const CURRENT_YOGA_TEACHER = {
  id: 'dev-yoga',
  name: 'Smt. Sasmita Behera',
  centre: 'Palur Yoga Centre',
  location: 'Palur',
  block: 'Rangeilunda',
}

export const MIN_REPORT_PHOTOS = 2

export const SEED_CLASSES: YogaClass[] = [
  {
    id: 'yc-1',
    name: 'Morning Wellness',
    startTime: '05:30',
    endTime: '06:30',
    days: 'Mon – Sat',
    venue: 'Palur GP Hall',
    focus: 'Breathing, sun salutation and flexibility',
    status: 'Active',
  },
  {
    id: 'yc-2',
    name: 'Senior Citizens',
    startTime: '07:00',
    endTime: '07:45',
    days: 'Mon – Sat',
    venue: 'Palur GP Hall',
    focus: 'Chair yoga, joint mobility and pranayama',
    status: 'Active',
  },
  {
    id: 'yc-3',
    name: 'Evening Flow',
    startTime: '17:30',
    endTime: '18:30',
    days: 'Mon, Wed, Fri',
    venue: 'Anganwadi Centre, Palur',
    focus: 'Stress relief and posture',
    status: 'Paused',
  },
]

const PEOPLE: Array<[string, number, YogaParticipant['gender'], string, string]> = [
  ['Smt. Kamala Behera', 58, 'F', 'yc-1', 'Palur'],
  ['Sri Ramesh Nayak', 62, 'M', 'yc-2', 'Palur'],
  ['Smt. Latika Sahu', 55, 'F', 'yc-1', 'Gopalpur'],
  ['Sri Bikash Pradhan', 49, 'M', 'yc-1', 'Palur'],
  ['Smt. Minati Das', 61, 'F', 'yc-2', 'Haripur'],
  ['Smt. Rashmita Jena', 34, 'F', 'yc-1', 'Palur'],
  ['Sri Prakash Swain', 66, 'M', 'yc-2', 'Gopalpur'],
  ['Smt. Sabitri Mallick', 68, 'F', 'yc-2', 'Palur'],
  ['Sri Ajit Rout', 41, 'M', 'yc-1', 'Haripur'],
  ['Smt. Puspa Behera', 38, 'F', 'yc-1', 'Palur'],
  ['Sri Gopal Dash', 57, 'M', 'yc-3', 'Palur'],
  ['Smt. Jayanti Patra', 45, 'F', 'yc-3', 'Gopalpur'],
]

export function seedParticipants(): YogaParticipant[] {
  return PEOPLE.map(([name, age, gender, classId, village], index) => ({
    id: `yp-${index + 1}`,
    name,
    age,
    gender,
    phone: `98${String(61234500 + index * 137).padStart(8, '0')}`,
    village,
    classId,
    joinedOn: daysAgoIso(index === 9 ? 2 : 30 + index * 3),
    healthNote: index === 1 ? 'Knee pain, avoid deep squats' : '',
    status: 'Active',
  }))
}

const PHOTO_URLS = [
  'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=900&q=70',
  'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=900&q=70',
  'https://images.unsplash.com/photo-1575052814086-f385e2e2ad1b?auto=format&fit=crop&w=900&q=70',
  'https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?auto=format&fit=crop&w=900&q=70',
]

/** Participants who usually skip, so attendance health varies. */
const IRREGULAR = new Set(['yp-3', 'yp-5', 'yp-9'])

function isSunday(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).getDay() === 0
}

export function seedHistory(participants: YogaParticipant[]) {
  const photos: YogaPhoto[] = [
    {
      id: 'ph-today-1',
      date: daysAgoIso(0),
      classId: 'yc-1',
      caption: 'Session start',
      src: PHOTO_URLS[0],
      uploadedAt: '05:42',
      status: 'Pending',
    },
    {
      id: 'ph-today-2',
      date: daysAgoIso(0),
      classId: 'yc-1',
      caption: 'Group pose',
      src: PHOTO_URLS[2],
      uploadedAt: '06:05',
      status: 'Pending',
    },
  ]
  const reports: YogaDailyReport[] = []
  let counter = 1000

  for (let ago = 14; ago >= 1; ago -= 1) {
    const date = daysAgoIso(ago)
    if (isSunday(date)) continue
    counter += 1

    const sessions = SEED_CLASSES.filter((c) => c.status === 'Active').map((c) => {
      const enrolledIds = participants
        .filter((p) => p.classId === c.id && p.joinedOn <= date)
        .map((p) => p.id)
      const presentIds = enrolledIds.filter(
        (id, i) => !(IRREGULAR.has(id) ? (ago + i) % 3 !== 0 : (ago + i) % 6 === 0),
      )
      return {
        classId: c.id,
        className: c.name,
        time: classTime(c),
        enrolledIds,
        presentIds,
        notes: '',
      }
    })

    const photoIds = [0, 1].map((n) => {
      const id = `ph-${date}-${n}`
      photos.push({
        id,
        date,
        classId: 'yc-1',
        caption: n === 0 ? 'Session start' : 'Group practice',
        src: PHOTO_URLS[(ago + n) % PHOTO_URLS.length],
        uploadedAt: n === 0 ? '05:40' : '06:10',
        status: ago <= 1 ? 'Pending' : 'Verified',
      })
      return id
    })

    const returned = ago === 6
    reports.push({
      id: `yr-${date}`,
      reportId: `YR-${counter}`,
      teacherId: CURRENT_YOGA_TEACHER.id,
      date,
      submittedAt: '09:15',
      sessions,
      summary:
        'Both sessions held as planned. Focus on breathing, sun salutation and gentle stretches.',
      challenges: ago % 4 === 0 ? 'Light rain delayed the morning session by 10 minutes.' : '',
      nextPlan: 'Continue pranayama series and follow up with irregular participants.',
      photoIds,
      status: ago <= 1 ? 'Submitted' : returned ? 'Returned' : 'Approved',
      adminNote: returned
        ? 'Group photo is blurry. Please upload a clearer photo and resubmit.'
        : ago > 1
          ? 'Verified with photos.'
          : undefined,
    })
  }

  return { photos, reports }
}
