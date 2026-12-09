import { Link } from 'react-router-dom'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DAILY_SUBMISSIONS } from '@/features/dashboard/admin-command-centre-data'
import { THEME } from '@/constants/theme'

export function DailySubmissionsChart() {
  return (
    <Card className="h-full rounded-xl border-border/80 shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-base font-semibold text-forest">
          Daily submissions
        </CardTitle>
        <Link
          to="/admin/analytics"
          className="text-sm font-medium text-primary hover:underline"
        >
          Analytics
        </Link>
      </CardHeader>
      <CardContent className="h-[220px] pt-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={DAILY_SUBMISSIONS}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="submissionFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={THEME.chrome} stopOpacity={0.28} />
                <stop offset="95%" stopColor={THEME.chrome} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke={THEME.border}
              vertical={false}
            />
            <XAxis
              dataKey="day"
              tick={{ fontSize: 12, fill: THEME.muted }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              domain={[0, 360]}
              ticks={[0, 90, 180, 270, 360]}
              tick={{ fontSize: 12, fill: THEME.muted }}
              axisLine={false}
              tickLine={false}
              width={36}
            />
            <Tooltip
              formatter={(value) => [`${value}`, 'Submissions']}
              contentStyle={{
                borderRadius: '8px',
                borderColor: THEME.border,
                fontSize: '12px',
              }}
            />
            <Area
              type="monotone"
              dataKey="count"
              stroke={THEME.chrome}
              strokeWidth={2.5}
              fill="url(#submissionFill)"
              dot={{ r: 3.5, fill: THEME.chrome, strokeWidth: 0 }}
              activeDot={{ r: 5 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
