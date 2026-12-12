import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { useTheme } from '../hooks/useTheme'

export default function GpaChart({ data }) {
  const { isDark } = useTheme()

  const gridColor = isDark ? '#1e293b' : '#e2e8f0'
  const tickColor = isDark ? '#94a3b8' : '#64748b'
  const strokeColor = isDark ? '#3b82f6' : '#2563eb'

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="gpaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={strokeColor} stopOpacity={isDark ? 0.35 : 0.3} />
              <stop offset="95%" stopColor={strokeColor} stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />

          <XAxis
            dataKey="term"
            tick={{ fontSize: 12, fill: tickColor }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[0, 4]}
            ticks={[0, 1, 2, 3, 4]}
            tick={{ fontSize: 12, fill: tickColor }}
            axisLine={false}
            tickLine={false}
          />

          <Tooltip
            formatter={(value) => [value.toFixed(2), 'GPA']}
            contentStyle={{
              backgroundColor: isDark ? '#0f172a' : '#ffffff',
              borderColor: isDark ? '#1e293b' : '#e2e8f0',
              borderRadius: '0.75rem',
              color: isDark ? '#f8fafc' : '#0f172a',
            }}
            labelStyle={{ color: isDark ? '#cbd5e1' : '#334155', fontWeight: 600 }}
            itemStyle={{ color: isDark ? '#60a5fa' : '#2563eb' }}
          />

          <Area
            type="monotone"
            dataKey="gpa"
            stroke={strokeColor}
            strokeWidth={3}
            fill="url(#gpaFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}