// Modal.tsx — native <dialog> modal for low-frequency features (guest export/import).
// Esc, backdrop click and the close button all dismiss; native close events flow back into React state
// so the dialog never gets out of sync with the `open` prop.
import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';

interface ModalProps {
  open: boolean;
  onClose(): void;
  title: string;
  children: ReactNode;
}

export default function Modal({ open, onClose, title, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  // Open the native dialog when `open` flips true (it unmounts entirely when false).
  useEffect(() => {
    const dlg = ref.current;
    if (open && dlg && !dlg.open) {
dlg.showModal();
}
  }, [open]);

  // Esc fires a native 'close' event — route it back into React state so `open` stays truthful.
  useEffect(() => {
    const dlg = ref.current;
    if (!dlg || !open) {
return;
}
    const handleClose = () => onClose();
    dlg.addEventListener('close', handleClose);
    return () => dlg.removeEventListener('close', handleClose);
  }, [open, onClose]);

  if (!open) {
return null;
}

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-label={title}
      onClick={e => {
        if (e.target === e.currentTarget) {
onClose();
} // backdrop click
      }}
    >
      <div className="modal__header">
        <h2 className="modal__title">{title}</h2>
        <button type="button" className="btn btn--ghost btn--small" onClick={onClose} aria-label="Close dialog">
          ✕
        </button>
      </div>
      {children}
    </dialog>
  );
}