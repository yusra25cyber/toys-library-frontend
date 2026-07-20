import { Modal } from './Modal';
import { Button } from './Button';
import { AlertTriangle } from 'lucide-react';

export function ConfirmDialog({ open, onConfirm, onCancel, title, message, confirmLabel = 'Delete', variant = 'danger' }) {
  return (
    <Modal open={open} onClose={onCancel} title={title}>
      <div className="flex items-start gap-4 mb-6">
        <div className="w-10 h-10 rounded-full bg-danger-light flex items-center justify-center shrink-0">
          <AlertTriangle size={20} className="text-danger" />
        </div>
        <div>
          <p className="text-sm text-text-body">{message}</p>
          {variant === 'danger' && (
            <p className="text-xs text-text-muted mt-2">This action cannot be undone.</p>
          )}
        </div>
      </div>
      <div className="flex gap-3 justify-end">
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button variant={variant} onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </Modal>
  );
}
