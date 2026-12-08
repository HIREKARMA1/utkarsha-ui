import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  coverageTone,
  type CoverageCell,
} from '@/features/dashboard/admin-command-centre-data'

interface GpCoverageCardProps {
  cells: CoverageCell[]
}

export function GpCoverageCard({ cells }: GpCoverageCardProps) {
  return (
    <Card className="h-full rounded-xl border-border/80 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-base text-forest">
          Gram Panchayat coverage today
        </CardTitle>
        <CardDescription>
          Strong 90%+ · Good 75–89% · Watch 60–74% · Act below 60%
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {cells.map((cell) => (
            <div
              key={cell.id}
              className={`rounded-md px-3 py-3 ${coverageTone(cell.rate)}`}
            >
              <p className="truncate text-sm font-medium">{cell.name}</p>
              <p className="mt-1 text-lg font-semibold">{cell.rate}%</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
