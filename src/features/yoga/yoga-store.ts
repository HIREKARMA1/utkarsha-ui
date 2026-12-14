import { useMemo, useSyncExternalStore } from 'react'
import { currentTimeLabel, todayIso } from '@/features/src-work/dates'
import {
  CURRENT_YOGA_TEACHER,
  SEED_CLASSES,
  seedHistory,
  seedParticipants,
} from '@/features/yoga/seed-data'
import type {
  AttendanceHealth,
  YogaClass,
  YogaDailyReport,
  YogaParticipant,
  YogaPhoto,
  YogaPhotoStatus,
  YogaReportStatus,
  YogaSessionEntry,
} from '@/features/yoga/types'

const STORAGE_KEY = 'utkarsha.yoga-work.v1'

interface YogaState {
  classes: YogaClass[]
  participants: YogaParticipant[]
  photos: YogaPhoto[]
  reports: YogaDailyReport[]
}

const listeners = new Set<() => void>()
let state = readState()

function seedState(): YogaState {
  const participants = seedParticipants()
  return { classes: SEED_CLASSES, participants, ...seedHistory(participants) }
}

function readState(): YogaState {
  if (typeof window === 'undefined') return seedState()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as YogaState) : seedState()
  } catch {
    return seedState()
  }
}

/** Throws when browser storage is full, so callers can tell the user. */
function setState(next: YogaState) {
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

function useYogaState() {
  return useSyncExternalStore(subscribe, () => state)
}

const newId = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`

/* ---------- Classes ---------- */

export function useYogaClasses() {
  return useYogaState().classes
}

export function addYogaClass(input: Omit<YogaClass, 'id'>) {
  setState({ ...state, classes: [...state.classes, { ...input, id: newId('yc') }] })
}

export function updateYogaClass(id: string, patch: Omit<YogaClass, 'id'>) {
  setState({
    ...state,
    classes: state.classes.map((c) => (c.id === id ? { ...c, ...patch } : c)),
  })
}

/** Participants of a deleted class stay registered but become unassigned. */
export function deleteYogaClass(id: string) {
  setState({
    ...state,
    classes: state.classes.filter((c) => c.id !== id),
    participants: state.participants.map((p) =>
      p.classId === id ? { ...p, classId: '' } : p,
    ),
  })
}

/* ---------- Participants ---------- */

export function useYogaParticipants() {
  return useYogaState().participants
}

export function addYogaParticipant(input: Omit<YogaParticipant, 'id' | 'joinedOn'>) {
  setState({
    ...state,
    participants: [
      { ...input, id: newId('yp'), joinedOn: todayIso() },
      ...state.participants,
    ],
  })
}

export function updateYogaParticipant(
  id: string,
  patch: Omit<YogaParticipant, 'id' | 'joinedOn'>,
) {
  setState({
    ...state,
    participants: state.participants.map((p) =>
      p.id === id ? { ...p, ...patch } : p,
    ),
  })
}

export function deleteYogaParticipant(id: string) {
  setState({
    ...state,
    participants: state.participants.filter((p) => p.id !== id),
  })
}

export interface ParticipantAttendance {
  attended: number
  sessions: number
  rate: number
  health: AttendanceHealth
}

const RECENT_SESSIONS = 5

/** Attendance across the most recent reported sessions of the participant's class. */
export function participantAttendance(
  participant: YogaParticipant,
  reports: YogaDailyReport[],
): ParticipantAttendance {
  const sessions = [...reports]
    .sort((a, b) => b.date.localeCompare(a.date))
    .flatMap((r) => r.sessions)
    .filter((s) => s.enrolledIds.includes(participant.id))
    .slice(0, RECENT_SESSIONS)
  const attended = sessions.filter((s) => s.presentIds.includes(participant.id)).length
  const rate = sessions.length ? Math.round((attended / sessions.length) * 100) : 0
  const health: AttendanceHealth =
    participant.status === 'Inactive'
      ? 'Inactive'
      : sessions.length === 0
        ? 'New'
        : rate >= 60
          ? 'Regular'
          : 'At risk'
  return { attended, sessions: sessions.length, rate, health }
}

/* ---------- Photos ---------- */

export function useYogaPhotos() {
  return useYogaState().photos
}

const MAX_PHOTO_EDGE = 1280

/** Downscales to JPEG so photos fit comfortably in browser storage. */
export function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, MAX_PHOTO_EDGE / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', 0.72))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error(`${file.name} is not a readable image`))
    }
    img.src = url
  })
}

export function addYogaPhotos(
  items: Array<Pick<YogaPhoto, 'src' | 'caption' | 'classId' | 'date'>>,
) {
  const uploadedAt = currentTimeLabel()
  setState({
    ...state,
    photos: [
      ...items.map((item) => ({
        ...item,
        id: newId('ph'),
        uploadedAt,
        status: 'Pending' as const,
      })),
      ...state.photos,
    ],
  })
}

export function updateYogaPhoto(
  id: string,
  patch: Partial<Pick<YogaPhoto, 'caption' | 'classId'>>,
) {
  setState({
    ...state,
    photos: state.photos.map((p) => (p.id === id ? { ...p, ...patch } : p)),
  })
}

export function setYogaPhotoStatus(id: string, status: YogaPhotoStatus) {
  setState({
    ...state,
    photos: state.photos.map((p) => (p.id === id ? { ...p, status } : p)),
  })
}

export function deleteYogaPhoto(id: string) {
  setState({
    ...state,
    photos: state.photos.filter((p) => p.id !== id),
    reports: state.reports.map((r) =>
      r.photoIds.includes(id)
        ? { ...r, photoIds: r.photoIds.filter((pid) => pid !== id) }
        : r,
    ),
  })
}

/* ---------- Daily reports ---------- */

export function useYogaReports() {
  const { reports } = useYogaState()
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
  }, 1000)
  return `YR-${max + 1}`
}

/** One report per day; resubmitting replaces the earlier one. */
export function submitYogaReport(input: {
  date: string
  sessions: YogaSessionEntry[]
  summary: string
  challenges: string
  nextPlan: string
  photoIds: string[]
}) {
  const existing = state.reports.find(
    (r) => r.teacherId === CURRENT_YOGA_TEACHER.id && r.date === input.date,
  )
  const report: YogaDailyReport = {
    ...input,
    id: existing?.id ?? newId('yr'),
    reportId: existing?.reportId ?? nextReportId(),
    teacherId: CURRENT_YOGA_TEACHER.id,
    submittedAt: currentTimeLabel(),
    status: 'Submitted',
  }
  setState({
    ...state,
    reports: [report, ...state.reports.filter((r) => r.id !== report.id)],
  })
  return report
}

export function reviewYogaReport(
  id: string,
  status: Exclude<YogaReportStatus, 'Submitted'>,
  adminNote = '',
) {
  setState({
    ...state,
    reports: state.reports.map((r) =>
      r.id === id ? { ...r, status, adminNote: adminNote.trim() || undefined } : r,
    ),
  })
}

export function reportTotals(report: Pick<YogaDailyReport, 'sessions'>) {
  const present = report.sessions.reduce((sum, s) => sum + s.presentIds.length, 0)
  const enrolled = report.sessions.reduce((sum, s) => sum + s.enrolledIds.length, 0)
  return {
    present,
    enrolled,
    rate: enrolled ? Math.round((present / enrolled) * 100) : 0,
  }
}
