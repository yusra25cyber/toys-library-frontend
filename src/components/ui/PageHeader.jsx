import { cn } from '../../lib/utils';

export function PageHeader({ title, description, children, className }) {
  return (
    <div className={cn('bg-gradient-to-r from-primary-light via-white to-primary-light/50 rounded-xl border border-primary/10 border-l-4 border-l-primary px-5 py-3.5 flex items-center justify-between gap-4', className)}>
      <div className="min-w-0">
        <h1 className="text-lg font-bold text-text-heading truncate">{title}</h1>
        {description && <p className="text-xs text-text-muted mt-0.5 truncate">{description}</p>}
      </div>
      {children && <div className="shrink-0">{children}</div>}
    </div>
  );
}
