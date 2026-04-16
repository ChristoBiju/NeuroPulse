import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer } from 'recharts'

function segmentColor(score) {
  if (score >= 70) return '#22D3A0'
  if (score >= 45) return '#F5A623'
  return '#F05A5A'
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const score = payload[0]?.value
  return (
    <div style={{
      background: '#0D1835',
      border: '1px solid #1A3060',
      borderRadius: '8px',
      padding: '0.6rem 0.9rem',
    }}>
      <p style={{ fontFamily: 'var(--font-display)', fontSize: '0.75rem', color: '#7A90B8', marginBottom: '2px' }}>
        Segment {label}
      </p>
      <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 700, color: segmentColor(score) }}>
        {score} <span style={{ fontSize: '0.7rem', color: '#7A90B8' }}>/ 100</span>
      </p>
      <p style={{ fontSize: '0.7rem', color: '#7A90B8', marginTop: '2px' }}>
        {score >= 70 ? 'High neural engagement' : score >= 45 ? 'Moderate activation' : 'Low engagement — review this section'}
      </p>
    </div>
  )
}

export default function Heatmap({ segmentScores }) {
  const data = segmentScores.map((score, i) => ({
    segment: i + 1,
    score,
    label: `S${i + 1}`,
  }))

  const avg = Math.round(segmentScores.reduce((a, b) => a + b, 0) / segmentScores.length)

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <div>
          <h3 style={styles.title}>Brain Engagement Heatmap</h3>
          <p style={styles.subtitle}>Predicted neural activation per 4-second segment</p>
        </div>
        <div style={styles.legend}>
          {[{ color: '#22D3A0', label: 'High (70+)' }, { color: '#F5A623', label: 'Mid (45-70)' }, { color: '#F05A5A', label: 'Low (<45)' }].map(l => (
            <div key={l.label} style={styles.legendItem}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: l.color }} />
              <span style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>{l.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div style={{ height: 200 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00C2CB" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#00C2CB" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1A3060" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: '#7A90B8', fontSize: 11, fontFamily: 'DM Sans' }}
              axisLine={false} tickLine={false}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fill: '#7A90B8', fontSize: 11, fontFamily: 'DM Sans' }}
              axisLine={false} tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            {/* Average line */}
            <ReferenceLine y={avg} stroke="#00C2CB" strokeDasharray="4 3" strokeOpacity={0.5}
              label={{ value: `avg ${avg}`, fill: '#00C2CB', fontSize: 10, fontFamily: 'DM Sans' }} />
            {/* Danger zone */}
            <ReferenceLine y={45} stroke="#F05A5A" strokeDasharray="3 3" strokeOpacity={0.4} />
            <Area
              type="monotone"
              dataKey="score"
              stroke="#00C2CB"
              strokeWidth={2}
              fill="url(#scoreGrad)"
              dot={(props) => {
                const { cx, cy, payload } = props
                return <circle key={payload.segment} cx={cx} cy={cy} r={4}
                  fill={segmentColor(payload.score)} stroke="var(--bg-card)" strokeWidth={1.5} />
              }}
              activeDot={{ r: 6, strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Segment pills */}
      <div style={styles.pills}>
        {segmentScores.map((score, i) => (
          <div key={i} style={{ ...styles.pill, borderColor: segmentColor(score), color: segmentColor(score) }}>
            <span style={styles.pillSeg}>S{i + 1}</span>
            <span style={styles.pillScore}>{score}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

const styles = {
  card: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: '16px',
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.2rem',
    animation: 'fadeUp 0.55s ease both',
    animationDelay: '0.1s',
  },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' },
  title: { fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 700, color: 'var(--off-white)' },
  subtitle: { fontSize: '0.78rem', color: 'var(--muted)', marginTop: '2px' },
  legend: { display: 'flex', gap: '0.8rem', alignItems: 'center' },
  legendItem: { display: 'flex', gap: '0.3rem', alignItems: 'center' },
  pills: { display: 'flex', flexWrap: 'wrap', gap: '0.4rem' },
  pill: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    border: '1px solid',
    borderRadius: '8px',
    padding: '0.3rem 0.5rem',
    minWidth: '42px',
  },
  pillSeg: { fontSize: '0.6rem', color: 'var(--muted)', fontFamily: 'var(--font-display)' },
  pillScore: { fontSize: '0.82rem', fontFamily: 'var(--font-display)', fontWeight: 700 },
}
