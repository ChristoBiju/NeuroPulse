export default function Suggestions({ suggestions }) {
  if (!suggestions?.length) return null

  const typeStyles = {
    warning: { bg: 'rgba(240,90,90,0.07)',  border: 'rgba(240,90,90,0.25)',  label: 'WARNING',  labelColor: '#F05A5A' },
    tip:     { bg: 'rgba(0,194,203,0.07)',  border: 'rgba(0,194,203,0.25)',  label: 'TIP',      labelColor: '#00C2CB' },
    success: { bg: 'rgba(34,211,160,0.07)', border: 'rgba(34,211,160,0.25)', label: 'GREAT',    labelColor: '#22D3A0' },
  }

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <h3 style={styles.title}>AI Improvement Suggestions</h3>
        <span style={styles.count}>{suggestions.length} insights</span>
      </div>

      <div style={styles.list}>
        {suggestions.map((s, i) => {
          const ts = typeStyles[s.type] || typeStyles.tip
          return (
            <div
              key={i}
              style={{
                ...styles.item,
                background: ts.bg,
                borderColor: ts.border,
                animationDelay: `${0.15 + i * 0.08}s`,
              }}
            >
              <div style={styles.itemTop}>
                <span style={styles.icon}>{s.icon}</span>
                <span style={styles.area}>{s.area}</span>
                <span style={{ ...styles.typeLabel, color: ts.labelColor }}>
                  {ts.label}
                </span>
              </div>
              <p style={styles.message}>{s.message}</p>
            </div>
          )
        })}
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
    gap: '1rem',
    animation: 'fadeUp 0.6s ease both',
    animationDelay: '0.2s',
  },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 700, color: 'var(--off-white)' },
  count: {
    fontSize: '0.72rem', color: 'var(--muted)',
    background: 'var(--bg-light)', border: '1px solid var(--border)',
    borderRadius: '20px', padding: '0.2rem 0.6rem',
  },
  list: { display: 'flex', flexDirection: 'column', gap: '0.75rem' },
  item: {
    border: '1px solid',
    borderRadius: '10px',
    padding: '0.9rem 1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
    animation: 'fadeUp 0.4s ease both',
  },
  itemTop: { display: 'flex', alignItems: 'center', gap: '0.5rem' },
  icon: { fontSize: '1rem' },
  area: { fontFamily: 'var(--font-display)', fontSize: '0.85rem', fontWeight: 600, color: 'var(--off-white)', flex: 1 },
  typeLabel: {
    fontSize: '0.65rem',
    fontFamily: 'var(--font-display)',
    fontWeight: 700,
    letterSpacing: '0.8px',
  },
  message: { fontSize: '0.83rem', color: 'var(--muted)', lineHeight: 1.55 },
}
