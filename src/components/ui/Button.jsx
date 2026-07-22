import { cn } from '../../lib/utils';

const variants = {
  primary: 'bg-primary text-white hover:bg-primary-hover shadow-sm active:shadow-inner',
  secondary: 'bg-white text-text-body border border-border hover:bg-page hover:border-primary/30 active:bg-primary-light/30',
  ghost: 'bg-transparent text-text-body hover:bg-primary-light/20 active:bg-primary-light/40',
  danger: 'bg-danger text-white hover:bg-danger/80 shadow-sm active:shadow-inner',
};

const sizes = {
  sm: 'px-3 py-1.5 text-xs min-h-[30px]',
  md: 'px-4 py-2 text-sm min-h-[36px]',
  lg: 'px-6 py-2.5 text-sm min-h-[42px]',
};

export function Button({ children, variant = 'primary', size = 'md', className, disabled, loading, ...props }) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none cursor-pointer select-none',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-1',
        'hover:-translate-y-px active:translate-y-0',
        variants[variant],
        sizes[size],
        className
      )}
      disabled={disabled || loading}
      aria-disabled={disabled || loading || undefined}
      {...props}
    >
      {loading && (
        <svg className="animate-spin -ml-1 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      )}
      {children}
    </button>
  );
}
