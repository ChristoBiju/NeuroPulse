import { useState } from 'react'
import UploadZone from './components/UploadZone'
import ScoreCard from './components/ScoreCard'
import Heatmap from './components/Heatmap'
import Suggestions from './components/Suggestions'

export default function App() {
  const [result, setResult]   = useState(null)
  const [loading, setLoading] = useState(false)

  const handleResult = (data) => {
    setResult(data)
    setLoading(false)
  }

  const reset = () => {
    setResult(null)
    setLoading(false)
  }

  return (
    <div style={styles.root}>

      {/* Nav bar */}
      <nav style={styles.nav}>
        <div style={styles.navLogo} onClick={reset}>
          <span style={{ color: '#fff' }}>Neuro</span>
          <span style={{ color: '#00C2CB' }}>Pulse</span>
        </div>
        <div style={styles.navRight}>
          {result && (
            <button style={styles.newAnalysis} onClick={reset}>
              + New Analysis
            </button>
          )}
          <span style={styles.badge}>TRIBE v2</span>
        </div>
      </nav>

      {/* Main content */}
      <main style={styles.main}>
        {!result ? (
          <UploadZone onResult={handleResult} onLoading={setLoading} />
        ) : (
          <div style={styles.dashboard}>

            {/* Dashboard header */}
            <div style={styles.dashHeader}>
              <h2 style={styles.dashTitle}>Analysis Complete</h2>
              <p style={styles.dashSub}>
                Brain engagement analysis for <strong style={{ color: 'var(--off-white)' }}>{result.filename}</strong>
                &nbsp;·&nbsp; {result.n_segments} segments &nbsp;·&nbsp; {result.content_type}
              </p>
            </div>

            {/* Score + Heatmap row */}
            <div style={styles.topRow}>
              <div style={styles.scoreCol}>
                <ScoreCard data={result} />
              </div>
              <div style={styles.heatmapCol}>
                <Heatmap segmentScores={result.segment_scores} />
              </div>
            </div>

            {/* Suggestions */}
            <Suggestions suggestions={result.suggestions} />

            {/* Science note */}
            <div style={styles.scienceNote}>
              <span style={styles.sciIcon}>🧠</span>
              <p style={styles.sciText}>
                Scores are derived from predicted fMRI brain activation patterns using Meta's TRIBE v2 model
                — a transformer trained on 500+ hours of neural recordings from 700+ participants.
                Higher scores indicate stronger predicted activation in the ventral visual and auditory cortex streams.
              </p>
            </div>

          </div>
        )}
      </main>

      {/* Footer */}
      <footer style={styles.footer}>
        <span>NeuroPulse · Technoverse Hackathon 2026</span>
        <span style={{ color: 'var(--border)' }}>·</span>
        <span>Powered by Meta TRIBE v2 · cognizant</span>
      </footer>
    </div>
  )
}

const styles = {
  root: { minHeight: '100vh', display: 'flex', flexDirection: 'column' },

  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem 2rem',
    borderBottom: '1px solid var(--border)',
    background: 'rgba(6,13,31,0.85)',
    backdropFilter: 'blur(10px)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  navLogo: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.3rem',
    fontWeight: 800,
    cursor: 'pointer',
    letterSpacing: '-0.5px',
  },
  navRight: { display: 'flex', alignItems: 'center', gap: '0.75rem' },
  newAnalysis: {
    background: 'none',
    border: '1px solid var(--teal-dim)',
    color: 'var(--teal)',
    borderRadius: '7px',
    padding: '0.35rem 0.9rem',
    fontSize: '0.82rem',
    fontFamily: 'var(--font-display)',
    fontWeight: 600,
    cursor: 'pointer',
  },
  badge: {
    background: 'var(--teal-faint)',
    border: '1px solid var(--teal-dim)',
    color: 'var(--teal)',
    borderRadius: '6px',
    padding: '0.2rem 0.6rem',
    fontSize: '0.7rem',
    fontFamily: 'var(--font-display)',
    fontWeight: 700,
    letterSpacing: '0.5px',
  },

  main: { flex: 1 },

  dashboard: {
    maxWidth: '1100px',
    margin: '0 auto',
    padding: '2rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
    animation: 'fadeIn 0.4s ease both',
  },
  dashHeader: { marginBottom: '0.25rem' },
  dashTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.6rem',
    fontWeight: 800,
    color: 'var(--white)',
    marginBottom: '0.3rem',
  },
  dashSub: { fontSize: '0.88rem', color: 'var(--muted)' },

  topRow: {
    display: 'grid',
    gridTemplateColumns: '380px 1fr',
    gap: '1.5rem',
    alignItems: 'start',
  },
  scoreCol: {},
  heatmapCol: {},

  scienceNote: {
    display: 'flex',
    gap: '0.75rem',
    background: 'var(--bg-light)',
    border: '1px solid var(--border)',
    borderRadius: '12px',
    padding: '1rem 1.2rem',
    alignItems: 'flex-start',
  },
  sciIcon: { fontSize: '1.1rem', flexShrink: 0, marginTop: '1px' },
  sciText: { fontSize: '0.78rem', color: 'var(--muted)', lineHeight: 1.6 },

  footer: {
    display: 'flex',
    justifyContent: 'center',
    gap: '0.75rem',
    padding: '1.2rem',
    fontSize: '0.75rem',
    color: 'var(--muted)',
    borderTop: '1px solid var(--border)',
  },
}
