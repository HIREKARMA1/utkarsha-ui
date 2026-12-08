import { Download, Plus, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  REPORT_BLOCKS,
  REPORT_DATES,
  REPORT_PROGRAMMES,
  REPORT_STATUSES,
} from '@/features/daily-reports/mock-data'

interface DailyReportsToolbarProps {
  search: string
  onSearchChange: (value: string) => void
  programme: string
  onProgrammeChange: (value: string) => void
  block: string
  onBlockChange: (value: string) => void
  date: string
  onDateChange: (value: string) => void
  status: string
  onStatusChange: (value: string) => void
  onExport?: () => void
  onSubmitReport?: () => void
  sectionTitle?: string
  sectionDescription?: string
}

export function DailyReportsToolbar({
  search,
  onSearchChange,
  programme,
  onProgrammeChange,
  block,
  onBlockChange,
  date,
  onDateChange,
  status,
  onStatusChange,
  onExport,
  onSubmitReport,
  sectionTitle = 'Daily Reports',
  sectionDescription = 'Search, filter and review submitted field reports.',
}: DailyReportsToolbarProps) {
  return (
    <div className="space-y-4 border-b border-border px-4 py-4 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h2 className="font-serif text-2xl font-semibold text-forest">
            {sectionTitle}
          </h2>
          <p className="text-sm text-muted-foreground">{sectionDescription}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-10 rounded-lg border-border bg-card text-forest shadow-sm hover:bg-muted"
            onClick={onExport}
          >
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="h-10 rounded-lg text-forest hover:bg-[#E4EFE9]"
            onClick={onSubmitReport}
          >
            <Plus className="h-4 w-4" />
            Submit Report
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search worker or report ID"
            aria-label="Search worker or report ID"
            className="h-10 rounded-lg border-border bg-card pl-9 shadow-sm"
          />
        </div>

        <div className="grid flex-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Select value={programme} onValueChange={onProgrammeChange}>
            <SelectTrigger
              aria-label="Filter by programme"
              className="h-10 w-full rounded-lg border-border bg-card shadow-sm"
            >
              <SelectValue placeholder="All programmes" />
            </SelectTrigger>
            <SelectContent>
              {REPORT_PROGRAMMES.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={block} onValueChange={onBlockChange}>
            <SelectTrigger
              aria-label="Filter by block"
              className="h-10 w-full rounded-lg border-border bg-card shadow-sm"
            >
              <SelectValue placeholder="All blocks" />
            </SelectTrigger>
            <SelectContent>
              {REPORT_BLOCKS.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={date} onValueChange={onDateChange}>
            <SelectTrigger
              aria-label="Filter by date"
              className="h-10 w-full rounded-lg border-border bg-card shadow-sm"
            >
              <SelectValue placeholder="Today" />
            </SelectTrigger>
            <SelectContent>
              {REPORT_DATES.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={status} onValueChange={onStatusChange}>
            <SelectTrigger
              aria-label="Filter by status"
              className="h-10 w-full rounded-lg border-border bg-card shadow-sm"
            >
              <SelectValue placeholder="All status" />
            </SelectTrigger>
            <SelectContent>
              {REPORT_STATUSES.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  )
}
