import { Cell, Pie, PieChart } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PROGRAMME_REPORTS } from '@/features/dashboard/admin-command-centre-data'
import { THEME } from '@/constants/theme'

const CHART_SIZE = 168
const INNER = 58
const OUTER = 78

export function ReportsByProgrammeChart() {
  const total = PROGRAMME_REPORTS.reduce((sum, item) => sum + item.submitted, 0)
  const chartData = PROGRAMME_REPORTS.map((item) => ({
    name: item.name,
    value: item.submitted,
    color: item.color,
  }))

  return (
    <Card className="h-full rounded-2xl border-border/80 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold text-forest">
          Reports by programme
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div
            className="relative shrink-0"
            style={{ width: CHART_SIZE, height: CHART_SIZE }}
          >
            <PieChart width={CHART_SIZE} height={CHART_SIZE}>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={INNER}
                outerRadius={OUTER}
                paddingAngle={3}
                stroke="none"
                startAngle={90}
                endAngle={-270}
              >
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <p className="text-2xl font-semibold leading-none tracking-tight text-forest">
                {total}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">reports</p>
            </div>
          </div>

          <ul className="w-full min-w-0 flex-1 space-y-3">
            {PROGRAMME_REPORTS.map((item) => {
              const pct = Math.round((item.submitted / item.total) * 100)
              return (
                <li key={item.name} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="flex min-w-0 items-center gap-2 font-medium text-foreground">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: item.color }}
                        aria-hidden
                      />
                      <span className="truncate">{item.name}</span>
                    </span>
                    <span className="shrink-0 tabular-nums text-muted-foreground">
                      <span className="font-semibold text-foreground">
                        {item.submitted}
                      </span>
                      /{item.total}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        <p className="sr-only">
          Chart colors use forest, gold and slate from the design system (
          {THEME.programmeYoga}, {THEME.programmeSrc}, {THEME.programmeTeacher}).
        </p>
      </CardContent>
    </Card>
  )
}
