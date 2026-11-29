export default function StatCard({ icon: Icon, label, value, hint, tone = 'lavender' }) {
  return (
    <div className={'stat-card tone-' + tone}>
      <div className="stat-icon" aria-hidden="true">
        <Icon size={22} />
      </div>
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {hint && <div className="stat-hint">{hint}</div>}
      </div>
    </div>
  );
}
