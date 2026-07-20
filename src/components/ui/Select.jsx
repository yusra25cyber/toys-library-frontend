import { cn } from '../../lib/utils';

export function Select({ label, error, options, id, className, ...props }) {
  const selectId = id || `select-${label?.toLowerCase().replace(/\s+/g, '-') || Math.random().toString(36).slice(2)}`;
  return (
    <div className="space-y-1.5">
      {label && <label htmlFor={selectId} className="block text-sm font-medium text-text-heading">{label}</label>}
      <select
        id={selectId}
        className={cn(
          'w-full rounded-lg border border-border px-3 py-2 text-sm text-text-body outline-none transition-all duration-150 bg-white',
          'focus:border-primary focus:ring-2 focus:ring-primary/30',
          'hover:border-primary/50',
          error && 'border-danger hover:border-danger focus:border-danger focus:ring-danger/30',
          className
        )}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? `${selectId}-error` : undefined}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {error && <p id={`${selectId}-error`} className="text-xs text-danger" role="alert">{error}</p>}
    </div>
  );
}
