import { cn } from '../../lib/utils';

export function Input({ label, error, id, className, suffix, ...props }) {
  const inputId = id || `input-${label?.toLowerCase().replace(/\s+/g, '-') || Math.random().toString(36).slice(2)}`;
  return (
    <div className="space-y-1.5">
      {label && <label htmlFor={inputId} className="block text-sm font-medium text-text-heading">{label}</label>}
      <div className="relative">
        <input
          id={inputId}
          className={cn(
            'w-full rounded-lg border border-border px-3 py-2 text-sm text-text-body outline-none transition-all duration-150 placeholder:text-text-muted bg-white',
            'focus:border-primary focus:ring-2 focus:ring-primary/30',
            'hover:border-primary/50',
            error && 'border-danger hover:border-danger focus:border-danger focus:ring-danger/30',
            suffix && 'pr-10',
            className
          )}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${inputId}-error` : undefined}
          {...props}
        />
        {suffix && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3">
            {suffix}
          </div>
        )}
      </div>
      {error && <p id={`${inputId}-error`} className="text-xs text-danger" role="alert">{error}</p>}
    </div>
  );
}
