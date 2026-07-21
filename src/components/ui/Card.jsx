import { cn } from '../../lib/utils';

export function Card({ children, className, ...props }) {
  return (
    <div className={cn('bg-surface rounded-xl border border-border shadow-sm hover:shadow-md transition-all duration-200', className)} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({ children, className }) {
  return (
    <div className={cn('border-b border-border px-5 py-3.5', className)}>
      {children}
    </div>
  );
}

export function CardContent({ children, className }) {
  return (
    <div className={cn('px-5 py-4', className)}>
      {children}
    </div>
  );
}
