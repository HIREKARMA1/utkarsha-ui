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
            <CartesianGrid strokeDasharray="3 3" stroke="#d9e2ec" />
            <XAxis dataKey="day" tick={{ fontSize: 12 }} />
            <YAxis domain={[70, 100]} tick={{ fontSize: 12 }} unit="%" />
            <Tooltip
              formatter={(value) => [`${value}%`, 'Attendance']}
              contentStyle={{
                borderRadius: '8px',
                borderColor: '#d0d7de',
                fontSize: '12px',
              }}
            />
            <Line
              type="monotone"
              dataKey="rate"
              stroke="#1B3A5F"
              strokeWidth={2}
              dot={{ r: 3, fill: '#FF9933' }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
