import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ATTENDANCE_TREND } from '@/features/dashboard/mock-data'
import { THEME } from '@/constants/theme'

interface AttendanceTrendChartProps {
  title?: string
  description?: string
}

export function AttendanceTrendChart({
  title = 'Weekly attendance trend',
  description = 'Mock data for UI preview only',
}: AttendanceTrendChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={ATTENDANCE_TREND}>
            <CartesianGrid strokeDasharray="3 3" stroke={THEME.border} />
            <XAxis dataKey="day" tick={{ fontSize: 12 }} />
            <YAxis domain={[70, 100]} tick={{ fontSize: 12 }} unit="%" />
            <Tooltip
              formatter={(value) => [`${value}%`, 'Attendance']}
              contentStyle={{
                borderRadius: '8px',
                borderColor: THEME.border,
                fontSize: '12px',
              }}
            />
            <Line
              type="monotone"
              dataKey="rate"
              stroke={THEME.chrome}
              strokeWidth={2}
              dot={{ r: 3, fill: THEME.gold }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
