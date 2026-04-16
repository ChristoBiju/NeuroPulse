import { useEffect, useState } from 'react'

function ScoreRing({ score, size = 140, color = '#00C2CB' }) {
  const r = (size / 2) - 12
  const circ = 2 * Math.PI * r
  const [displayed, setDisplayed] = useState(0)

  useEffect(() => {
    let start = 0
    const step = score / 50
    const timer = setInterval(() => {
      start += step
      if (start >= score) { setDisplayed(score); clearInterval(timer) }
      else setDisplayed(Math.round(start))
    }, 20)
    return () => clearInterval(timer)
  }, [score])

  const offset = circ - (displayed / 100) * circ
  const scoreColor = score >= 70 ? '#22D3A0' : score >= 45 ? '#F5A623' : '#F05A5A'

  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size}>
        {/* Track */}
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#1A3060" strokeWidth="10" />
        {/* Progress */}
        <circle
          cx={size/2} cy={size/2} r={r}
          fill="none"
          stroke={scoreColor}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size/2} ${size/2})`}
          style={{ transition: 'stroke-dashoffset 0.05s linear' }}
        />
        {/* Glow */}
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={scoreColor} strokeWidth="3" opacity="0.15" />
      </svg>
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
      }}>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: size * 0.22, fontWeight: 800, color: scoreColor, lineHeight: 1 }}>
          {displayed}
        </span>
        <span style={{ fontSize: size * 0.09, color: 'var(--muted)', marginTop: '2px' }}>/ 100</span>
      </div>
    </div>
  )
}

function MiniStat({ label, value, color }) {
  return (
    <div style={styles.miniStat}>
      <span style={{ ...styles.miniVal, color }}>{value}</span>
      <span style={styles.miniLabel}>{label}</span>
    </div>
  )
}

export default function ScoreCard({ data }) {
  const { overall_score, peak_score, low_score, consistency, retention, filename, model, processing_time_s } = data

  const grade = overall_score >= 75 ? { label: 'STRONG', color: '#22D3A0' }
              : overall_score >= 55 ? { label: 'MODERATE', color: '#F5A623' }
              :                        { label: 'WEAK', color: '#F05A5A' }

  return (
    <div style={styles.card}>
      {/* Header */}
      <div style={styles.cardHeader}>
        <div>
          <p style={styles.filename}>{filename}</p>
          <p style={styles.modelTag}>{model}</p>
        </div>
        <span style={{ ...styles.grade, color: grade.color, borderColor: grade.color }}>
          {grade.label}
        </span>
      </div>

      {/* Main score + mini stats */}
      <div style={styles.scoreRow}>
        <div style={styles.ringWrap}>
          <ScoreRing score={overall_score} size={150} />
          <p style={styles.ringLabel}>NeuroPulse Score</p>
        </div>

        <div style={styles.statsGrid}>
          <MiniStat label="Peak Activation" value={`${peak_score}`} color="#22D3A0" />
          <MiniStat label="Low Point" value={`${low_score}`} color="#F05A5A" />
          <MiniStat label="Consistency" value={`${consistency}%`} color="#00C2CB" />
          <MiniStat label="Retention" value={`${retention}%`} color="#F5A623" />
        </div>
      </div>

      {/* Footer */}
      <div style={styles.cardFooter}>
        <span style={styles.footerText}>Analysed in {processing_time_s}s</span>
        <span style={styles.footerDot}>·</span>
        <span style={styles.footerText}>Powered by TRIBE v2</span>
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
    animation: 'fadeUp 0.5s ease both',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  filename: { fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.95rem', color: 'var(--off-white)' },
  modelTag: { fontSize: '0.75rem', color: 'var(--muted)', marginTop: '2px' },
  grade: {
    padding: '0.2rem 0.7rem',
    border: '1px solid',
    borderRadius: '6px',
    fontSize: '0.72rem',
    fontFamily: 'var(--font-display)',
    fontWeight: 700,
    letterSpacing: '1px',
  },
  scoreRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '2rem',
    flexWrap: 'wrap',
  },
  ringWrap: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' },
  ringLabel: { fontSize: '0.75rem', color: 'var(--muted)', fontFamily: 'var(--font-display)', letterSpacing: '0.5px' },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '0.75rem',
    flex: 1,
    minWidth: '180px',
  },
  miniStat: {
    background: 'var(--bg-light)',
    border: '1px solid var(--border)',
    borderRadius: '10px',
    padding: '0.75rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.2rem',
  },
  miniVal: { fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 800, lineHeight: 1 },
  miniLabel: { fontSize: '0.72rem', color: 'var(--muted)' },
  cardFooter: { display: 'flex', gap: '0.5rem', alignItems: 'center' },
  footerText: { fontSize: '0.75rem', color: 'var(--muted)' },
  footerDot: { color: 'var(--border)' },
}
