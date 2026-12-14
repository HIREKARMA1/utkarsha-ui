import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ATTENDANCE_TREND } from '@/features/dashboard/mock-data'
import { THEME } from '@/constants/theme'

const LINE = '#5A9E7F'

interface AttendanceTrendChartProps {
  title?: string
  description?: string
}

export function AttendanceTrendChart({
  title = 'Weekly attendance trend',
  description = 'Mock data for UI preview only',
}: AttendanceTrendChartProps) {
  return (
    <Card className="h-full rounded-2xl border-border/80 shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold text-forest">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="h-64 pt-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={ATTENDANCE_TREND}
            margin={{ top: 8, right: 8, left: -8, bottom: 0 }}
          >
            <defs>
              <linearGradient id="attendanceFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={LINE} stopOpacity={0.22} />
                <stop offset="100%" stopColor={LINE} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="4 4" stroke={THEME.border} />
            <XAxis
              dataKey="day"
              tick={{ fontSize: 12, fill: THEME.muted }}
              tickLine={false}
              axisLine={{ stroke: THEME.muted }}
            />
            <YAxis
              domain={[70, 100]}
              ticks={[70, 78, 86, 94, 100]}
              unit="%"
              tick={{ fontSize: 12, fill: THEME.muted }}
              tickLine={false}
              axisLine={{ stroke: THEME.muted }}
              width={48}
            />
            <Tooltip
              formatter={(value) => [`${value}%`, 'Attendance']}
              contentStyle={{
                borderRadius: '8px',
                borderColor: THEME.border,
                fontSize: '12px',
              }}
            />
            <Area
              type="monotone"
              dataKey="rate"
              stroke={LINE}
              strokeWidth={2}
              fill="url(#attendanceFill)"
              dot={{ r: 3.5, fill: LINE, strokeWidth: 0 }}
              activeDot={{ r: 5 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
