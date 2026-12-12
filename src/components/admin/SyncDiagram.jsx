import { platformMeta } from '../../data/platforms'
import { useTheme } from '../../hooks/useTheme'

const COLORS = { sis: '#2563eb', lms: '#059669', admissions: '#d97706' }
const DARK_TEXT_COLORS = { sis: '#60a5fa', lms: '#34d399', admissions: '#fbbf24' }
const NODES = {
  sis: { x: 95, y: 150 },
  lms: { x: 545, y: 150 },
  admissions: { x: 320, y: 40 },
}
const HUB = { x: 320, y: 150 }

// For one system, decide how its line to the hub should look.
function edgeState(node, jobs) {
  const running = jobs.filter(
    (j) => j.status === 'running' && (j.source === node || j.target === node)
  )
  const failed = jobs.filter(
    (j) => j.status === 'failed' && (j.source === node || j.target === node)
  )
  const sending = running.some((j) => j.source === node)
  return { active: running.length > 0, sending, failedCount: failed.length }
}

export default function SyncDiagram({ jobs }) {
  const { isDark } = useTheme()

  return (
    <svg viewBox="0 0 640 200" className="w-full" role="img" aria-label="Integration flow diagram">
      {Object.entries(NODES).map(([key, pos]) => {
        const { active, sending, failedCount } = edgeState(key, jobs)
        const from = sending || !active ? pos : HUB
        const to = sending || !active ? HUB : pos
        const idleStroke = isDark ? '#334155' : '#cbd5e1'
        const stroke = failedCount > 0 && !active ? '#ef4444' : active ? COLORS[key] : idleStroke

        return (
          <line
            key={key}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            stroke={stroke}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={active ? '6 6' : undefined}
            style={active ? { animation: 'flow 0.7s linear infinite' } : undefined}
          />
        )
      })}

      <rect x="240" y="125" width="160" height="50" rx="12" fill="#4f46e5" />
      <text x="320" y="147" textAnchor="middle" fontSize="13" fontWeight="700" fill="#ffffff">
        Integration Layer
      </text>
      <text x="320" y="163" textAnchor="middle" fontSize="10" fill="#c7d2fe">
        APIs &amp; Data Sync
      </text>

      {Object.entries(NODES).map(([key, pos]) => {
        const { failedCount } = edgeState(key, jobs)
        return (
          <g key={key}>
            <rect
              x={pos.x - 65}
              y={pos.y - 25}
              width="130"
              height="50"
              rx="12"
              fill={isDark ? '#0f172a' : '#ffffff'}
              stroke={COLORS[key]}
              strokeWidth="2"
            />
            <text
              x={pos.x}
              y={pos.y + 5}
              textAnchor="middle"
              fontSize="14"
              fontWeight="700"
              fill={isDark ? DARK_TEXT_COLORS[key] : COLORS[key]}
            >
              {platformMeta[key].name}
            </text>
            {failedCount > 0 && (
              <g>
                <circle cx={pos.x + 62} cy={pos.y - 22} r="11" fill="#ef4444" />
                <text
                  x={pos.x + 62}
                  y={pos.y - 18}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#ffffff"
                >
                  {failedCount}
                </text>
              </g>
            )}
          </g>
        )
      })}
    </svg>
  )
}