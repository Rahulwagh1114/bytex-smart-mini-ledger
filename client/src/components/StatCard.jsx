export default function StatCard({ label, value, helper, icon: Icon, tone = "" }) {
  return (
    <article className={`stat-card ${tone}`}>
      <div className="stat-icon">{Icon && <Icon size={21} />}</div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{helper}</small>
      </div>
    </article>
  );
}
