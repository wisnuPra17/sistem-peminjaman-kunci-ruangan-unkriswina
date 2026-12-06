export default function StatCard({ title, value, subtitle, icon: Icon, accent = 'purple' }) {
  const accentStyles = {
    purple: 'bg-brand-light text-brand-primary',
    green: 'bg-green-50 text-green-600',
    amber: 'bg-amber-50 text-amber-600',
    red: 'bg-red-50 text-red-600',
  };

  return (
    <div className="bg-white rounded-card border border-slate-200/80 p-5 shadow-soft flex items-start justify-between gap-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">{title}</p>
        <p className="text-2xl font-bold text-ink-primary mt-1.5">{value}</p>
        {subtitle && <p className="text-xs text-ink-secondary mt-1">{subtitle}</p>}
      </div>
      {Icon && (
        <div className={`p-3 rounded-xl shrink-0 ${accentStyles[accent] || accentStyles.purple}`}>
          <Icon className="w-5 h-5" />
        </div>
      )}
    </div>
  );
}
