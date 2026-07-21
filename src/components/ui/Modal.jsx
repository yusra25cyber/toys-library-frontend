import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export function Modal({ open, onClose, title, children }) {
  const ref = useRef(null);
  const titleId = useRef(`modal-title-${Math.random().toString(36).slice(2)}`);

  useEffect(() => {
    if (open) {
      ref.current?.focus();
      document.body.style.overflow = 'hidden';
    }
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    const focusHandler = (e) => {
      if (e.key === 'Tab' && ref.current) {
        const focusable = ref.current.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener('keydown', handler);
    window.addEventListener('keydown', focusHandler);
    return () => { window.removeEventListener('keydown', handler); window.removeEventListener('keydown', focusHandler); };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" style={{ animation: 'fadeIn 0.15s ease-out' }} onClick={onClose} role="dialog" aria-modal="true" aria-labelledby={titleId.current}>
      <div
        ref={ref}
        tabIndex={-1}
        className="bg-surface rounded-xl shadow-xl w-full max-w-lg mx-4 max-h-[85vh] overflow-y-auto"
        style={{ animation: 'zoomIn 0.15s ease-out' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
          <h2 id={titleId.current} className="text-base font-semibold text-text-heading">{title}</h2>
          <button onClick={onClose} className="text-text-muted hover:text-text-body transition-colors cursor-pointer p-1 rounded-md hover:bg-page" aria-label="Close modal">
            <X size={18} />
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
      </div>
    </div>
  );
}
