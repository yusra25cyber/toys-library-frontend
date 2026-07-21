import { cn } from '../../lib/utils';

export function Table({ children, className }) {
  return (
    <div className={cn('overflow-x-auto', className)}>
      <table className="w-full text-sm">
        {children}
      </table>
    </div>
  );
}

export function THead({ children }) {
  return (
    <thead className="bg-primary-light/30 text-left">
      {children}
    </thead>
  );
}

export function Th({ children, className }) {
  return (
    <th className={cn('px-4 py-3 text-xs font-semibold text-secondary uppercase tracking-wider', className)}>
      {children}
    </th>
  );
}

export function Td({ children, className }) {
  return (
    <td className={cn('px-4 py-3 text-text-body border-b border-border', className)}>
      {children}
    </td>
  );
}

export function Tr({ children, className }) {
  return (
    <tr className={cn('hover:bg-primary-light/20 transition-colors', className)}>
      {children}
    </tr>
  );
}

export function TBody({ children }) {
  return (
    <tbody className="divide-y divide-border">
      {children}
    </tbody>
  );
}
