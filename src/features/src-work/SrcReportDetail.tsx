import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatIsoDate } from '@/features/src-work/dates'
import {
  APPLICANT_STATUS_PILL,
  PILL,
  REPORT_STATUS_LABEL,
  REPORT_STATUS_PILL,
  schemeBreakdown,
} from '@/features/src-work/src-ui'
import type { SrcEodReport, SrcMember } from '@/features/src-work/types'
import { cn } from '@/lib/utils'

const HEAD = 'h-9 bg-muted/40 px-3 text-[11px]'
const CELL = 'px-3 py-2.5'

interface SrcReportDetailProps {
  report: SrcEodReport
  member?: SrcMember
}

function TextBlock({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-1 text-sm whitespace-pre-line text-foreground">
        {value || '—'}
      </p>
    </div>
  )
}

export function SrcReportDetail({ report, member }: SrcReportDetailProps) {
  const breakdown = schemeBreakdown(report.entries)
  const newCount = report.entries.filter(
    (e) => e.action === 'New application',
  ).length
  const approved = report.entries.filter((e) => e.status === 'Approved').length

  return (
    <div className="space-y-5">
      <dl className="grid grid-cols-[7rem_1fr] gap-x-3 gap-y-2 rounded-xl border border-border bg-muted/40 p-4 text-sm">
        <dt className="text-muted-foreground">Report</dt>
        <dd className="font-semibold text-forest">{report.reportId}</dd>
        {member ? (
          <>
            <dt className="text-muted-foreground">SRC member</dt>
            <dd className="font-medium">{member.name}</dd>
            <dt className="text-muted-foreground">Centre</dt>
            <dd className="font-medium">
              {member.centre} · {member.block}
            </dd>
          </>
        ) : null}
        <dt className="text-muted-foreground">Work date</dt>
        <dd className="font-medium">{formatIsoDate(report.date)}</dd>
        <dt className="text-muted-foreground">Submitted</dt>
        <dd className="font-medium tabular-nums">{report.submittedAt}</dd>
        <dt className="text-muted-foreground">Status</dt>
        <dd>
          <span className={cn(PILL, REPORT_STATUS_PILL[report.status])}>
            {REPORT_STATUS_LABEL[report.status]}
          </span>
        </dd>
      </dl>

      {report.adminNote ? (
        <div
          className={cn(
            'rounded-xl border px-4 py-3 text-sm',
            report.status === 'Returned'
              ? 'border-[#F8C4C4] bg-[#FEF2F2] text-[#B91C1C]'
              : 'border-[#BFE3CC] bg-[#F0FAF3] text-[#1F6B43]',
          )}
        >
          <p className="font-semibold">Admin note</p>
          <p className="mt-0.5">{report.adminNote}</p>
        </div>
      ) : null}

      <div className="grid grid-cols-3 gap-3">
        {[
          ['Applicants handled', report.entries.length],
          ['New applications', newCount],
          ['Approved', approved],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-xl border border-border bg-card px-3 py-2.5"
          >
            <p className="text-[11px] font-medium text-muted-foreground uppercase">
              {label}
            </p>
            <p className="mt-0.5 text-xl font-semibold tabular-nums text-forest">
              {value}
            </p>
          </div>
        ))}
      </div>

      <TextBlock label="Work summary" value={report.summary} />

      <div>
        <p className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Scheme-wise summary
        </p>
        <div className="overflow-x-auto rounded-xl border border-border">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className={HEAD}>Scheme</TableHead>
                <TableHead className={cn(HEAD, 'text-right')}>Total</TableHead>
                <TableHead className={cn(HEAD, 'text-right')}>New</TableHead>
                <TableHead className={cn(HEAD, 'text-right')}>Approved</TableHead>
                <TableHead className={cn(HEAD, 'text-right')}>Pending</TableHead>
                <TableHead className={cn(HEAD, 'text-right')}>Rejected</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {breakdown.map((row) => (
                <TableRow key={row.scheme}>
                  <TableCell className={cn(CELL, 'font-medium')}>
                    {row.scheme}
                  </TableCell>
                  {[row.total, row.newApplications, row.approved, row.pending, row.rejected].map(
                    (value, index) => (
                      <TableCell
                        key={index}
                        className={cn(CELL, 'text-right tabular-nums')}
                      >
                        {value}
                      </TableCell>
                    ),
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Applicant-wise work ({report.entries.length})
        </p>
        <ul className="space-y-2">
          {report.entries.map((e) => (
            <li
              key={e.applicantId}
              className="rounded-xl border border-border bg-card px-4 py-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-forest">{e.applicantName}</p>
                  <p className="text-xs text-muted-foreground">
                    {[e.phone, e.village].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <span className={cn(PILL, APPLICANT_STATUS_PILL[e.status])}>
                  {e.status}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                <span>
                  <span className="text-muted-foreground">Scheme: </span>
                  <span className="font-medium">{e.scheme}</span>
                </span>
                <span>
                  <span className="text-muted-foreground">Work done: </span>
                  <span className="font-medium">{e.action}</span>
                </span>
              </div>
              <p className="mt-1.5 text-sm text-foreground">{e.remark}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextBlock label="Challenges faced" value={report.challenges} />
        <TextBlock label="Plan for tomorrow" value={report.nextPlan} />
      </div>
    </div>
  )
}
