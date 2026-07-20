import { cn } from '../../lib/utils';

export function Spinner({ size = 'md', className }) {
  const sizes = { sm: 'h-4 w-4 border-2', md: 'h-8 w-8 border-2', lg: 'h-12 w-12 border-[3px]' };
  return (
    <div className={cn('flex items-center justify-center py-16', className)}>
      <div className={cn(
        'animate-spin rounded-full border-border border-t-primary',
        sizes[size]
      )} />
    </div>
  );
}
