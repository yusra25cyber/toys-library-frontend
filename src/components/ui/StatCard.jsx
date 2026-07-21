import { cn } from '../../lib/utils';

const accentColors = {
  primary: 'bg-primary-light text-primary',
  success: 'bg-success-light text-success',
  warning: 'bg-warning-light text-warning',
  danger: 'bg-danger-light text-danger',
  info: 'bg-info-light text-info',
};

export function StatCard({ value, label, accent = 'primary', icon: Icon }) {
  return (
    <div className="bg-surface rounded-xl border border-border shadow-sm p-5 hover:shadow-md hover:-translate-y-0.5 transition-all">
      <div className="flex items-center justify-between mb-2">
        <span className="text-2xl font-bold text-text-heading">{value}</span>
        {Icon && (
          <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center', accentColors[accent])} aria-hidden="true">
            <Icon size={18} />
          </div>
        )}
      </div>
      <p className="text-sm text-text-muted">{label}</p>
    </div>
  );
}
