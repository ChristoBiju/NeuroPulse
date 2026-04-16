import { useState, useRef, useCallback } from 'react'

const ACCEPTED = '.mp4,.mov,.avi,.mkv,.webm,.mp3,.wav,.flac,.ogg,.m4a'

export default function UploadZone({ onResult, onLoading }) {
  const [dragging, setDragging] = useState(false)
  const [file, setFile]         = useState(null)
  const [error, setError]       = useState('')
  const [progress, setProgress] = useState('')
  const inputRef = useRef()

  const handleFile = useCallback(async (f) => {
    if (!f) return
    const ext = f.name.split('.').pop().toLowerCase()
    const allowed = ['mp4','mov','avi','mkv','webm','mp3','wav','flac','ogg','m4a']
    if (!allowed.includes(ext)) {
      setError(`Unsupported file type .${ext}. Please upload a video or audio file.`)
      return
    }
    setFile(f)
    setError('')
    await uploadFile(f)
  }, [])

  const uploadFile = async (f) => {
    onLoading(true)
    setProgress('Extracting features...')

    const formData = new FormData()
    formData.append('file', f)

    try {
      // Cycle progress messages to keep UI lively
      const messages = [
        'Extracting visual features...',
        'Processing audio stream...',
        'Running brain activation model...',
        'Mapping ventral visual cortex...',
        'Analysing auditory pathways...',
        'Generating NeuroPulse Score...',
      ]
      let msgIdx = 0
      const interval = setInterval(() => {
        msgIdx = (msgIdx + 1) % messages.length
        setProgress(messages[msgIdx])
      }, 1400)

      const res = await fetch('/api/score', { method: 'POST', body: formData })
      clearInterval(interval)

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Server error')
      }

      const data = await res.json()
      onResult(data)
    } catch (err) {
      setError(err.message)
      onLoading(false)
    }
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }

  const loadDemo = async () => {
    onLoading(true)
    setProgress('Loading demo analysis...')
    try {
      const res = await fetch('/api/demo')
      const data = await res.json()
      onResult(data)
    } catch {
      // Fallback demo data if backend not running
      onResult(DEMO_DATA)
    }
  }

  return (
    <div style={styles.wrapper}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.logo}>
          <span style={styles.logoNeuro}>Neuro</span>
          <span style={styles.logoPulse}>Pulse</span>
        </div>
        <p style={styles.tagline}>
          AI Content Intelligence — powered by Meta's TRIBE v2 brain-response model
        </p>
      </div>

      {/* Upload Zone */}
      <div
        style={{ ...styles.dropzone, ...(dragging ? styles.dropzoneDrag : {}) }}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED}
          style={{ display: 'none' }}
          onChange={(e) => handleFile(e.target.files[0])}
        />

        <div style={styles.uploadIcon}>
          <BrainIcon />
        </div>

        {progress ? (
          <div style={styles.progressWrap}>
            <div style={styles.spinner} />
            <p style={styles.progressText}>{progress}</p>
          </div>
        ) : (
          <>
            <p style={styles.dropText}>
              {file ? file.name : 'Drop your video or audio here'}
            </p>
            <p style={styles.dropSub}>
              Supports MP4, MOV, AVI, MP3, WAV and more · Max 200MB
            </p>
            <button style={styles.browseBtn} onClick={(e) => { e.stopPropagation(); inputRef.current.click() }}>
              Browse Files
            </button>
          </>
        )}
      </div>

      {error && <p style={styles.error}>⚠ {error}</p>}

      {/* Demo CTA */}
      <div style={styles.demoRow}>
        <span style={styles.demoText}>No file? Try the</span>
        <button style={styles.demoBtn} onClick={loadDemo}>
          ✦ Live Demo
        </button>
      </div>

      {/* Feature pills */}
      <div style={styles.pills}>
        {['Brain Engagement Score', 'Segment Heatmap', 'AI Suggestions', 'Retention Analysis'].map(p => (
          <span key={p} style={styles.pill}>{p}</span>
        ))}
      </div>
    </div>
  )
}

function BrainIcon() {
  return (
    <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
      <circle cx="26" cy="26" r="25" stroke="#00C2CB" strokeWidth="1.5" strokeDasharray="4 3" />
      <circle cx="26" cy="26" r="16" fill="rgba(0,194,203,0.08)" stroke="#00C2CB" strokeWidth="1" />
      <circle cx="26" cy="26" r="6" fill="#00C2CB" opacity="0.7" />
      <circle cx="26" cy="26" r="2.5" fill="#00C2CB" />
      {[0,60,120,180,240,300].map((deg, i) => {
        const r = 16, x = 26 + r * Math.cos(deg * Math.PI/180), y = 26 + r * Math.sin(deg * Math.PI/180)
        return <circle key={i} cx={x} cy={y} r="2" fill="#00C2CB" opacity="0.6" />
      })}
    </svg>
  )
}

const styles = {
  wrapper: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
    gap: '2rem',
    animation: 'fadeUp 0.6s ease both',
  },
  header: { textAlign: 'center' },
  logo: { fontFamily: 'var(--font-display)', fontSize: '3.2rem', fontWeight: 800, letterSpacing: '-1px', marginBottom: '0.5rem' },
  logoNeuro: { color: 'var(--white)' },
  logoPulse: { color: 'var(--teal)' },
  tagline: { color: 'var(--muted)', fontSize: '0.95rem', maxWidth: '480px', margin: '0 auto' },
  dropzone: {
    width: '100%',
    maxWidth: '560px',
    border: '1.5px dashed var(--teal-dim)',
    borderRadius: '16px',
    background: 'var(--teal-faint)',
    padding: '3rem 2rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1rem',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  dropzoneDrag: {
    borderColor: 'var(--teal)',
    background: 'rgba(0,194,203,0.14)',
    transform: 'scale(1.01)',
  },
  uploadIcon: { marginBottom: '0.5rem' },
  dropText: { fontSize: '1.05rem', color: 'var(--off-white)', fontWeight: 500, textAlign: 'center' },
  dropSub: { fontSize: '0.82rem', color: 'var(--muted)', textAlign: 'center' },
  browseBtn: {
    marginTop: '0.5rem',
    padding: '0.55rem 1.6rem',
    background: 'var(--teal)',
    color: 'var(--bg)',
    border: 'none',
    borderRadius: '8px',
    fontSize: '0.9rem',
    fontFamily: 'var(--font-display)',
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'opacity 0.2s',
  },
  progressWrap: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' },
  spinner: {
    width: '32px', height: '32px',
    border: '2.5px solid var(--border)',
    borderTop: '2.5px solid var(--teal)',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  progressText: { color: 'var(--teal)', fontSize: '0.9rem', fontFamily: 'var(--font-display)' },
  error: { color: 'var(--red)', fontSize: '0.88rem', maxWidth: '480px', textAlign: 'center' },
  demoRow: { display: 'flex', alignItems: 'center', gap: '0.6rem' },
  demoText: { color: 'var(--muted)', fontSize: '0.88rem' },
  demoBtn: {
    background: 'none',
    border: '1px solid var(--amber)',
    color: 'var(--amber)',
    borderRadius: '6px',
    padding: '0.3rem 0.9rem',
    fontSize: '0.85rem',
    fontFamily: 'var(--font-display)',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background 0.2s',
  },
  pills: { display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center', maxWidth: '480px' },
  pill: {
    padding: '0.25rem 0.75rem',
    border: '1px solid var(--border)',
    borderRadius: '20px',
    fontSize: '0.75rem',
    color: 'var(--muted)',
    background: 'var(--bg-card)',
  },
}

// Fallback demo data when backend is offline
const DEMO_DATA = {
  status: 'success',
  content_type: 'video',
  model: 'NeuroPulse Demo',
  filename: 'demo_video.mp4',
  overall_score: 72.4,
  peak_score: 88.1,
  low_score: 31.2,
  consistency: 68.5,
  retention: 74.0,
  n_segments: 10,
  segment_scores: [58.2, 65.4, 71.0, 88.1, 82.3, 74.5, 61.2, 31.2, 48.7, 55.9],
  suggestions: [
    { type: 'warning', area: 'Opening Hook', icon: '⚡', message: 'First segment score is 58/100. Add high-motion visuals in the first 4 seconds.' },
    { type: 'warning', area: 'Low Engagement Zone', icon: '🔴', message: 'Segment 8 shows critically low activation (31.2). High drop-off risk.' },
    { type: 'tip',     area: 'Audio Enhancement', icon: '🎵', message: 'Background music at 60-70 BPM can increase auditory cortex engagement by ~20%.' },
    { type: 'success', area: 'Peak Moment', icon: '✅', message: 'Segment 4 achieves peak brain activation (88.1/100). Replicate this pattern.' },
  ]
}
