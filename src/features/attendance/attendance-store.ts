import { useSyncExternalStore } from 'react'
import {
  MOCK_ATTENDANCE,
  type AttendanceRecord,
  type PhotoVerificationStatus,
} from '@/features/sections/mock-data'

const STORAGE_KEY = 'utkarsha.attendance.v1'

interface AttendanceState {
  submissions: AttendanceRecord[]
  photoStatus: Record<string, PhotoVerificationStatus>
}

const EMPTY_STATE: AttendanceState = { submissions: [], photoStatus: {} }

const listeners = new Set<() => void>()
let state = readState()
let records = buildRecords(state)

function readState(): AttendanceState {
  if (typeof window === 'undefined') return EMPTY_STATE
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? { ...EMPTY_STATE, ...JSON.parse(raw) } : EMPTY_STATE
  } catch {
    return EMPTY_STATE
  }
}

function buildRecords(current: AttendanceState): AttendanceRecord[] {
  const submittedKeys = new Set(
    current.submissions.map((row) => `${row.date}|${row.batch}`),
  )
  return [
    ...current.submissions,
    ...MOCK_ATTENDANCE.filter(
      (row) => !submittedKeys.has(`${row.date}|${row.batch}`),
    ),
  ].map((row) =>
    current.photoStatus[row.id]
      ? { ...row, photoStatus: current.photoStatus[row.id] }
      : row,
  )
}

function setState(next: AttendanceState) {
  // Throws QuotaExceededError when photos fill localStorage; callers surface it.
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  state = next
  records = buildRecords(state)
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return
    state = readState()
    records = buildRecords(state)
    listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

export function useAttendanceRecords(): AttendanceRecord[] {
  return useSyncExternalStore(subscribe, () => records)
}

export function submitAttendance(record: AttendanceRecord) {
  setState({
    ...state,
    submissions: [
      record,
      ...state.submissions.filter(
        (row) => !(row.date === record.date && row.batch === record.batch),
      ),
    ],
  })
}

export function setPhotoStatus(id: string, status: PhotoVerificationStatus) {
  setState({ ...state, photoStatus: { ...state.photoStatus, [id]: status } })
}
