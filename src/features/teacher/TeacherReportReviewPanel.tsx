import { useState } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'
import { toast } from 'sonner'
import { PopupPanel } from '@/components/common/PopupPanel'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { formatIsoDate } from '@/features/src-work/dates'
import { CURRENT_TEACHER } from '@/features/teacher/dashboard-data'
import { TeacherReportDetail } from '@/features/teacher/TeacherReportDetail'
import type { TeacherDailyReport } from '@/features/teacher/types'
import {
  reviewTeacherReport,
  useTeacherStudents,
} from '@/features/teacher/teacher-store'
import { TEXTAREA } from '@/features/teacher/teacher-ui'

interface TeacherReportReviewPanelProps {
  report: TeacherDailyReport | null
  onClose: () => void
}

export function TeacherReportReviewPanel({
  report,
  onClose,
}: TeacherReportReviewPanelProps) {
  const students = useTeacherStudents()
  const [note, setNote] = useState('')

  const decide = (next: 'Approved' | 'Returned') => {
    if (!report) return
    if (next === 'Returned' && !note.trim()) {
      toast.error('Add a note so the teacher knows what to correct')
      return
    }
    reviewTeacherReport(report.id, next, note)
    toast.success(
      next === 'Approved'
        ? `${report.reportId} approved`
        : `${report.reportId} returned to ${CURRENT_TEACHER.name}`,
    )
    setNote('')
    onClose()
  }

  return (
    <PopupPanel
      open={Boolean(report)}
      onOpenChange={(open) => {
        if (!open) {
          setNote('')
          onClose()
        }
      }}
      title={report ? `Tuition daily report ${report.reportId}` : ''}
      description={
        report ? `${CURRENT_TEACHER.name} · ${formatIsoDate(report.date)}` : undefined
      }
      footer={
        report ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="teacher-admin-note">Admin note</Label>
              <textarea
                id="teacher-admin-note"
                rows={2}
                className={TEXTAREA}
                placeholder="Required when returning the report"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-2 sm:shrink-0">
              <Button
                type="button"
                className="bg-[#1F6B43] text-white hover:bg-[#1F6B43]/90"
                disabled={report.status === 'Approved'}
                onClick={() => decide('Approved')}
              >
                <CheckCircle2 className="h-4 w-4" />
                Approve & verify
              </Button>
              <Button
                type="button"
                variant="outline"
                className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                disabled={report.status === 'Returned'}
                onClick={() => decide('Returned')}
              >
                <XCircle className="h-4 w-4" />
                Return for correction
              </Button>
            </div>
          </div>
        ) : null
      }
    >
      {report ? (
        <TeacherReportDetail report={report} students={students} showTeacher />
      ) : null}
    </PopupPanel>
  )
}
