import { useMemo, useSyncExternalStore } from 'react'
import { submitAttendance } from '@/features/attendance/attendance-store'
import { currentTimeLabel, formatIsoDate, todayIso } from '@/features/src-work/dates'
import { CURRENT_TEACHER } from '@/features/teacher/dashboard-data'
import {
  SEED_CLASSES,
  seedHistory,
  seedStudents,
} from '@/features/teacher/seed-data'
import type {
  AttendanceHealth,
  TeacherAttendanceMark,
  TeacherClass,
  TeacherDailyReport,
  TeacherPhotoStatus,
  TeacherReportStatus,
  TeacherSessionEntry,
  TeacherStudent,
} from '@/features/teacher/types'
import {
  classRunsOnDay,
  classSchedule,
  weekdayShort,
} from '@/features/teacher/teacher-ui'

const STORAGE_KEY = 'utkarsha.teacher-work.v1'

interface TeacherState {
  classes: TeacherClass[]
  students: TeacherStudent[]
  attendance: TeacherAttendanceMark[]
  reports: TeacherDailyReport[]
}

const listeners = new Set<() => void>()
let state = readState()

function seedState(): TeacherState {
  const students = seedStudents()
  return { classes: SEED_CLASSES, students, ...seedHistory(students) }
}

function readState(): TeacherState {
  if (typeof window === 'undefined') return seedState()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as TeacherState) : seedState()
  } catch {
    return seedState()
  }
}

function setState(next: TeacherState) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  state = next
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return
    state = readState()
    listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

function useTeacherState() {
  return useSyncExternalStore(subscribe, () => state)
}

const newId = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`

/* ---------- Classes ---------- */

export function useTeacherClasses() {
  return useTeacherState().classes
}

export function useTodayTeacherClasses(date = todayIso()) {
  const classes = useTeacherClasses()
  const [y, m, d] = date.split('-').map(Number)
  const weekday = weekdayShort(new Date(y, m - 1, d))
  return useMemo(
    () =>
      classes.filter(
        (c) => c.status === 'Active' && classRunsOnDay(c.days, weekday),
      ),
    [classes, weekday],
  )
}

export function addTeacherClass(input: Omit<TeacherClass, 'id'>) {
  setState({ ...state, classes: [...state.classes, { ...input, id: newId('tc') }] })
}

export function updateTeacherClass(id: string, patch: Omit<TeacherClass, 'id'>) {
  setState({
    ...state,
    classes: state.classes.map((c) => (c.id === id ? { ...c, ...patch } : c)),
  })
}

export function deleteTeacherClass(id: string) {
  setState({
    ...state,
    classes: state.classes.filter((c) => c.id !== id),
    students: state.students.map((s) =>
      s.classId === id ? { ...s, classId: '' } : s,
    ),
  })
}

/* ---------- Students ---------- */

export function useTeacherStudents() {
  return useTeacherState().students
}

export function addTeacherStudent(input: Omit<TeacherStudent, 'id' | 'joinedOn'>) {
  setState({
    ...state,
    students: [
      { ...input, id: newId('ts'), joinedOn: todayIso() },
      ...state.students,
    ],
  })
}

export function updateTeacherStudent(
  id: string,
  patch: Omit<TeacherStudent, 'id' | 'joinedOn'>,
) {
  setState({
    ...state,
    students: state.students.map((s) => (s.id === id ? { ...s, ...patch } : s)),
  })
}

export function deleteTeacherStudent(id: string) {
  setState({
    ...state,
    students: state.students.filter((s) => s.id !== id),
  })
}

export interface StudentAttendance {
  attended: number
  sessions: number
  rate: number
  health: AttendanceHealth
}

const RECENT = 5

export function studentAttendance(
  student: TeacherStudent,
  attendance: TeacherAttendanceMark[],
): StudentAttendance {
  const sessions = [...attendance]
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((a) => a.enrolledIds.includes(student.id))
    .slice(0, RECENT)
  const attended = sessions.filter((s) => s.presentIds.includes(student.id)).length
  const rate = sessions.length ? Math.round((attended / sessions.length) * 100) : 0
  const health: AttendanceHealth =
    student.status === 'Inactive'
      ? 'Inactive'
      : sessions.length === 0
        ? 'New'
        : rate >= 60
          ? 'Regular'
          : 'At risk'
  return { attended, sessions: sessions.length, rate, health }
}

/* ---------- Attendance ---------- */

export function useTeacherAttendance() {
  return useTeacherState().attendance
}

export function getAttendanceFor(classId: string, date: string) {
  return state.attendance.find((a) => a.classId === classId && a.date === date)
}

/** Saves class attendance and mirrors it into the Admin attendance queue. */
export function saveTeacherAttendance(input: {
  classId: string
  date: string
  presentIds: string[]
  notes?: string
  photoUrl?: string
}) {
  const cls = state.classes.find((c) => c.id === input.classId)
  if (!cls) throw new Error('Class not found')
  const enrolledIds = state.students
    .filter(
      (s) =>
        s.classId === input.classId &&
        s.status === 'Active' &&
        s.joinedOn <= input.date,
    )
    .map((s) => s.id)
  const existing = state.attendance.find(
    (a) => a.classId === input.classId && a.date === input.date,
  )
  const mark: TeacherAttendanceMark = {
    id: existing?.id ?? newId('ta'),
    classId: cls.id,
    className: cls.name,
    date: input.date,
    enrolledIds,
    presentIds: input.presentIds.filter((id) => enrolledIds.includes(id)),
    photoUrl: input.photoUrl ?? existing?.photoUrl,
    photoStatus: input.photoUrl
      ? 'Pending'
      : (existing?.photoStatus ?? 'Pending'),
    notes: (input.notes ?? existing?.notes ?? '').trim(),
    submittedAt: currentTimeLabel(),
  }
  setState({
    ...state,
    attendance: [mark, ...state.attendance.filter((a) => a.id !== mark.id)],
  })

  const present = mark.presentIds.length
  const total = mark.enrolledIds.length || 1
  const displayDate = formatIsoDate(input.date)
  submitAttendance({
    id: `att-${mark.id}`,
    date: displayDate,
    batch: cls.name,
    programme: 'Tuition',
    block: cls.block,
    present,
    total: mark.enrolledIds.length,
    rate: `${Math.round((present / total) * 100)}%`,
    status: 'Submitted',
    teacher: CURRENT_TEACHER.name,
    submittedAt: `${displayDate.slice(0, 6)}, ${mark.submittedAt} IST`,
    photoUrl: mark.photoUrl,
    photoStatus: mark.photoStatus,
  })
  return mark
}

export function setTeacherAttendancePhotoStatus(
  id: string,
  status: TeacherPhotoStatus,
) {
  setState({
    ...state,
    attendance: state.attendance.map((a) =>
      a.id === id ? { ...a, photoStatus: status } : a,
    ),
  })
}

/* ---------- Daily reports ---------- */

export function useTeacherReports() {
  const { reports } = useTeacherState()
  return useMemo(
    () =>
      [...reports].sort((a, b) =>
        a.date === b.date
          ? b.submittedAt.localeCompare(a.submittedAt)
          : b.date.localeCompare(a.date),
      ),
    [reports],
  )
}

function nextReportId() {
  const max = state.reports.reduce((highest, report) => {
    const n = Number.parseInt(report.reportId.replace(/\D/g, ''), 10)
    return Number.isFinite(n) ? Math.max(highest, n) : highest
  }, 2000)
  return `TR-${max + 1}`
}

export function buildSessionsFromAttendance(date: string): TeacherSessionEntry[] {
  const weekday = (() => {
    const [y, m, d] = date.split('-').map(Number)
    return weekdayShort(new Date(y, m - 1, d))
  })()
  return state.classes
    .filter((c) => c.status === 'Active' && classRunsOnDay(c.days, weekday))
    .map((c) => {
      const mark = state.attendance.find((a) => a.classId === c.id && a.date === date)
      const enrolledIds =
        mark?.enrolledIds ??
        state.students
          .filter(
            (s) => s.classId === c.id && s.status === 'Active' && s.joinedOn <= date,
          )
          .map((s) => s.id)
      return {
        classId: c.id,
        className: c.name,
        subject: c.subject,
        time: classSchedule(c),
        enrolledIds,
        presentIds: mark?.presentIds ?? [],
        notes: mark?.notes ?? '',
        photoUrl: mark?.photoUrl,
      }
    })
}

export function submitTeacherReport(input: {
  date: string
  sessions: TeacherSessionEntry[]
  summary: string
  challenges: string
  nextPlan: string
}) {
  const existing = state.reports.find(
    (r) => r.teacherId === CURRENT_TEACHER.id && r.date === input.date,
  )
  const report: TeacherDailyReport = {
    ...input,
    id: existing?.id ?? newId('tr'),
    reportId: existing?.reportId ?? nextReportId(),
    teacherId: CURRENT_TEACHER.id,
    submittedAt: currentTimeLabel(),
    status: 'Submitted',
  }
  setState({
    ...state,
    reports: [report, ...state.reports.filter((r) => r.id !== report.id)],
  })
  return report
}

export function reviewTeacherReport(
  id: string,
  status: Exclude<TeacherReportStatus, 'Submitted'>,
  adminNote = '',
) {
  setState({
    ...state,
    reports: state.reports.map((r) =>
      r.id === id ? { ...r, status, adminNote: adminNote.trim() || undefined } : r,
    ),
  })
}

export function reportTotals(report: Pick<TeacherDailyReport, 'sessions'>) {
  const present = report.sessions.reduce((sum, s) => sum + s.presentIds.length, 0)
  const enrolled = report.sessions.reduce((sum, s) => sum + s.enrolledIds.length, 0)
  return {
    present,
    enrolled,
    rate: enrolled ? Math.round((present / enrolled) * 100) : 0,
  }
}
