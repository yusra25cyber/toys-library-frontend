import { cn } from '../../lib/utils';

export function Skeleton({ className }) {
  return (
    <div className={cn('animate-pulse rounded-md bg-primary-light/40', className)} />
  );
}
