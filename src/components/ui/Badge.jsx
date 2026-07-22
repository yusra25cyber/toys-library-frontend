import { cn } from '../../lib/utils';

const variants = {
  admin: 'bg-secondary-light text-secondary border-secondary/20',
  volunteer: 'bg-info-light text-info border-info/20',
  incharge: 'bg-primary-light text-primary border-primary/20',
  viewer: 'bg-surface-alt text-text-muted border-border',
  TAKEN: 'bg-warning-light text-warning border-warning/20',
  RETURNED: 'bg-success-light text-success border-success/20',
  OVERDUE: 'bg-danger-light text-danger border-danger/20',
};

export function Badge({ children, variant = 'default', className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border',
        variants[variant] || 'bg-surface-alt text-text-muted border-border',
        className
      )}
    >
      {children}
    </span>
  );
}
