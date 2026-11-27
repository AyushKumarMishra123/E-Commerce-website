import { useEffect, useRef } from 'react';
import { Info, X } from 'lucide-react';

export function DemoNoticeModal({ open, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="modal-dialog"
      aria-labelledby="demo-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="modal-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <Info size={20} color="#b45309" aria-hidden="true" />
            <h2 id="demo-modal-title" style={{ margin: 0, fontSize: '1.2rem' }}>
              Demonstration Storefront Notice
            </h2>
          </div>
          <button type="button" className="icon-btn" aria-label="Close notice" onClick={onClose}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <p style={{ margin: '0 0 0.85rem', color: 'var(--ink-secondary)' }}>
          <strong>Vespera Market</strong> is a full-stack e-commerce clone built with{' '}
          <strong>Node.js, Express, MongoDB, and React</strong> for demonstration purposes.
        </p>
        <ul style={{ margin: '0 0 1.25rem', paddingInlineStart: '1.25rem', color: 'var(--ink-secondary)' }}>
          <li>Browse products, search/filter/sort, and inspect detailed product pages.</li>
          <li>Create an account or sign in using HTTP-only JWT cookie authentication.</li>
          <li>Add, remove, and update product quantities persisted in MongoDB.</li>
          <li>
            <strong>No real purchases, shipping, or payment processing</strong> are supported.
          </li>
        </ul>
        <button type="button" className="btn btn-primary btn-full" onClick={onClose}>
          Got it, continue browsing
        </button>
      </div>
    </dialog>
  );
}
