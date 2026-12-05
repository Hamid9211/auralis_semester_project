import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  HIGH_ABOVE_MG_DL,
  LOW_BELOW_MG_DL,
  levelColor,
  levelLabel,
  type ChartPoint,
} from '../../lib/trends'

const CHART_HEIGHT = 300
// Size used before the container is measured, and in jsdom where nothing is measured.
const INITIAL_SIZE = { width: 720, height: CHART_HEIGHT }

const DAY_FORMAT = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' })
const TIME_FORMAT = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

interface DotProps {
  cx?: number
  cy?: number
  index?: number
  payload?: ChartPoint
}

/** One reading, coloured by its level (FR-TA-05). */
function LevelDot({ cx, cy, index, payload }: DotProps) {
  if (cx == null || cy == null || !payload) {
    return <g key={`empty-${index}`} />
  }
  return (
    <circle
      key={payload.id}
      data-testid="trend-point"
      data-level={payload.level}
      cx={cx}
      cy={cy}
      r={5}
      fill={levelColor(payload.level)}
      stroke="#ffffff"
      strokeWidth={1.5}
    />
  )
}

function yMax(points: ChartPoint[]): number {
  const highest = Math.max(HIGH_ABOVE_MG_DL, ...points.map((p) => p.value))
  return Math.ceil((highest + 20) / 50) * 50
}

export function TrendChart({ points }: { points: ChartPoint[] }) {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height={CHART_HEIGHT} initialDimension={INITIAL_SIZE}>
        <LineChart data={points} margin={{ top: 16, right: 24, bottom: 8, left: 0 }}>
          <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
          <XAxis
            dataKey="time"
            type="number"
            scale="time"
            domain={['dataMin', 'dataMax']}
            tickFormatter={(time: number) => DAY_FORMAT.format(time)}
            tick={{ fontSize: 12, fill: '#64748b' }}
          />
          <YAxis
            domain={[0, yMax(points)]}
            tick={{ fontSize: 12, fill: '#64748b' }}
            width={44}
            unit=""
          />
          <ReferenceLine
            y={LOW_BELOW_MG_DL}
            stroke={levelColor('low')}
            strokeDasharray="6 4"
            label={{ value: `Low < ${LOW_BELOW_MG_DL}`, position: 'insideBottomRight', fill: levelColor('low'), fontSize: 12 }}
          />
          <ReferenceLine
            y={HIGH_ABOVE_MG_DL}
            stroke={levelColor('high')}
            strokeDasharray="6 4"
            label={{ value: `High > ${HIGH_ABOVE_MG_DL}`, position: 'insideTopRight', fill: levelColor('high'), fontSize: 12 }}
          />
          <Tooltip
            labelFormatter={(time) => TIME_FORMAT.format(Number(time))}
            formatter={(value, _name, item) => [
              `${value} mg/dL (${levelLabel((item.payload as ChartPoint).level)})`,
              'Glucose',
            ]}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#94a3b8"
            strokeWidth={2}
            dot={LevelDot}
            activeDot={{ r: 7 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
