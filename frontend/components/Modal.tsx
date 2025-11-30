"use client";
/**
 * Accessible modal component
 * - Use to wrap content in SendAdaFlow preview or any dialogs
 * - Focus lock and accessibility should be enhanced for production
 */
import React from 'react';

export default function Modal({ children, open, onClose, title } : { children: React.ReactNode; open: boolean; onClose: () => void; title?: string }) {
  if (!open) return null;

  function handleDialogClick(e: React.MouseEvent) {
    e.stopPropagation();
  }

  return (
    <div role="dialog" aria-modal="true" aria-label={title || 'Dialog'} onClick={onClose} style={{ position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15,23,42,0.4)', zIndex: 9999 }}>
      <div onClick={handleDialogClick} style={{ background: '#fff', borderRadius: 12, padding: 18, maxWidth: 640, width: '90%', boxShadow: '0 20px 40px rgba(2,6,23,0.12)' }}>
        {title && <div style={{ fontWeight: 700, marginBottom: 8 }}>{title}</div>}
        {children}
        <div style={{ textAlign: 'right', marginTop: 12 }}>
          <button onClick={onClose} className="btn">Close</button>
        </div>
      </div>
    </div>
  );
}
