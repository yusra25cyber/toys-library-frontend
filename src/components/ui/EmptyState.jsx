import { cn } from '../../lib/utils';

export function EmptyState({ icon: Icon, title, message, action, children, className }) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-12 text-center', className)}>
      {Icon && (
        <div className="w-14 h-14 rounded-full bg-page flex items-center justify-center mb-4">
          <Icon className="w-7 h-7 text-text-muted" strokeWidth={1.5} />
        </div>
      )}
      {title && <h3 className="text-base font-semibold text-text-heading mb-1">{title}</h3>}
      {message && <p className="text-sm text-text-muted max-w-sm mx-auto leading-relaxed">{message}</p>}
      {(action || children) && <div className="mt-5">{action || children}</div>}
    </div>
  );
}
