export default function StatCard({ label, value, hint, icon: Icon, tone = 'green' }) {
  return <article className="stat-card">
    <div className="stat-top"><span>{label}</span><span className={`stat-icon ${tone}`}><Icon size={19} /></span></div>
    <div className="stat-value">{value}</div>
    <div className="stat-hint">{hint}</div>
  </article>
}
