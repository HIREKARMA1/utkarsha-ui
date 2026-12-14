import { useMemo, useSyncExternalStore } from 'react'
import { useManagedUsers } from '@/features/users/users-store'
import { currentTimeLabel, todayIso } from '@/features/src-work/dates'
import {
  SRC_SCHEME_OPTIONS,
  seedApplicants,
  seedReports,
} from '@/features/src-work/seed-data'
import type {
  SrcApplicantRecord,
  SrcEodReport,
  SrcMember,
  SrcReportEntry,
  SrcReportStatus,
  SrcScheme,
} from '@/features/src-work/types'

const STORAGE_KEY = 'utkarsha.src-work.v1'

interface SrcState {
  applicants: SrcApplicantRecord[]
  reports: SrcEodReport[]
  /** Absent in data saved before schemes became editable. */
  schemes?: SrcScheme[]
}

const listeners = new Set<() => void>()
let state = readState()

function seedState(): SrcState {
  const applicants = seedApplicants()
  return { applicants, reports: seedReports(applicants) }
}

function readState(): SrcState {
  if (typeof window === 'undefined') return seedState()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as SrcState) : seedState()
  } catch {
    return seedState()
  }
}

function setState(next: SrcState) {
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

function useSrcState() {
  return useSyncExternalStore(subscribe, () => state)
}

export function useSrcApplicants(srcId?: string) {
  const { applicants } = useSrcState()
  return useMemo(
    () => (srcId ? applicants.filter((a) => a.srcId === srcId) : applicants),
    [applicants, srcId],
  )
}

export function useSrcReports(srcId?: string) {
  const { reports } = useSrcState()
  return useMemo(() => {
    const scoped = srcId ? reports.filter((r) => r.srcId === srcId) : reports
    return [...scoped].sort((a, b) =>
      a.date === b.date
        ? b.submittedAt.localeCompare(a.submittedAt)
        : b.date.localeCompare(a.date),
    )
  }, [reports, srcId])
}

export function useSrcSchemes(): SrcScheme[] {
  return useSrcState().schemes ?? SRC_SCHEME_OPTIONS
}

export function isSchemeNameTaken(name: string) {
  const key = name.trim().toLowerCase()
  return (state.schemes ?? SRC_SCHEME_OPTIONS).some(
    (scheme) => scheme.name.toLowerCase() === key,
  )
}

export function addSrcScheme(input: Omit<SrcScheme, 'addedOn'>) {
  setState({
    ...state,
    schemes: [
      ...(state.schemes ?? SRC_SCHEME_OPTIONS),
      { ...input, addedOn: todayIso() },
    ],
  })
}

/** Applicants already registered under the scheme keep its name as history. */
export function deleteSrcScheme(name: string) {
  setState({
    ...state,
    schemes: (state.schemes ?? SRC_SCHEME_OPTIONS).filter(
      (scheme) => scheme.name !== name,
    ),
  })
}

/** SRC members are the users Admin created with the SRC role. */
export function useSrcMembers(): SrcMember[] {
  const users = useManagedUsers()
  return useMemo(
    () =>
      users
        .filter((user) => user.role === 'SRC')
        .map((user) => ({
          id: user.id,
          name: user.name,
          block: user.block,
          centre: user.gramPanchayat,
          phone: user.phone,
          status: user.status,
        })),
    [users],
  )
}

export function addApplicant(
  input: Omit<SrcApplicantRecord, 'id' | 'appliedOn' | 'updatedOn'>,
) {
  const today = todayIso()
  setState({
    ...state,
    applicants: [
      { ...input, id: `sa-${Date.now()}`, appliedOn: today, updatedOn: today },
      ...state.applicants,
    ],
  })
}

export function updateApplicant(
  id: string,
  patch: Partial<
    Pick<SrcApplicantRecord, 'status' | 'remark' | 'documentsPending' | 'scheme' | 'phone' | 'village' | 'name'>
  >,
) {
  setState({
    ...state,
    applicants: state.applicants.map((a) =>
      a.id === id ? { ...a, ...patch, updatedOn: todayIso() } : a,
    ),
  })
}

function nextReportId() {
  const max = state.reports.reduce((highest, report) => {
    const n = Number.parseInt(report.reportId.replace(/\D/g, ''), 10)
    return Number.isFinite(n) ? Math.max(highest, n) : highest
  }, 1000)
  return `SR-${max + 1}`
}

/** One report per SRC member per day; resubmitting replaces the earlier one. */
export function submitSrcReport(input: {
  srcId: string
  date: string
  summary: string
  challenges: string
  nextPlan: string
  entries: SrcReportEntry[]
}) {
  const existing = state.reports.find(
    (r) => r.srcId === input.srcId && r.date === input.date,
  )
  const report: SrcEodReport = {
    ...input,
    id: existing?.id ?? `sr-${Date.now()}`,
    reportId: existing?.reportId ?? nextReportId(),
    submittedAt: currentTimeLabel(),
    status: 'Submitted',
  }
  setState({
    ...state,
    reports: [report, ...state.reports.filter((r) => r.id !== report.id)],
  })
  return report
}

export function reviewSrcReport(
  id: string,
  status: Exclude<SrcReportStatus, 'Submitted'>,
  adminNote: string,
) {
  setState({
    ...state,
    reports: state.reports.map((r) =>
      r.id === id ? { ...r, status, adminNote: adminNote.trim() || undefined } : r,
    ),
  })
}
