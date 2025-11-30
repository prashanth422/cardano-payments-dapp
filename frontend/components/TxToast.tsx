"use client";
import React from 'react';
import styles from '../styles/wallet.module.css';

export default function TxToast({ type = 'success', message = '', onClose }: { type?: 'success'|'error'; message?: string; onClose?: () => void }) {
  return (
    <div className={styles.toast} role="status" aria-live="polite" style={{ background: type === 'success' ? '#16a34a' : '#dc2626' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ fontWeight: 700 }}>{type === 'success' ? 'Success' : 'Error'}</div>
        <div style={{ opacity: 0.9 }}>{message}</div>
        <div style={{ marginLeft: 'auto' }}>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }} aria-label="Close toast">✕</button>
        </div>
      </div>
    </div>
  );
}
