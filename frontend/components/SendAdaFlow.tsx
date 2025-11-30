"use client";
import React, { useState } from 'react';
import { useWallet } from '../lib/useWallet';
import { isBech32 } from '../../blockchain/utils';
import styles from '../styles/wallet.module.css';
import TxToast from './TxToast';

export default function SendAdaFlow() {
  const { connected, sendAda } = useWallet();
  const [to, setTo] = useState('');
  const [amount, setAmount] = useState<number>(0.1);
  const [note, setNote] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ type: 'success'|'error'; message: string } | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);

  function validate() {
    if (!isBech32(to)) return 'Invalid Cardano bech32 address';
    if (typeof amount !== 'number' || amount <= 0) return 'Amount must be greater than 0';
    return null;
  }

  async function confirmSend() {
    const err = validate();
    if (err) {
      setToast({ type: 'error', message: err });
      return;
    }

    setLoading(true);
    try {
      const res = await sendAda(to, amount, note ? { note } : undefined);
      setTxHash(res.txHash);
      setToast({ type: 'success', message: `Sent — tx ${res.txHash}` });
      setPreviewOpen(false);
    } catch (err: any) {
      setToast({ type: 'error', message: String(err?.message ?? err) });
    } finally {
      setLoading(false);
    }
  }

  const feeEstimateAda = 0.17; // placeholder: replace with Lucid fee estimation if available

  return (
    <div className={styles.sendCard} role="region" aria-label="Send ADA flow">
      <h3 style={{ marginTop: 0 }}>Send ADA</h3>

      <label className={styles.label}>Recipient address</label>
      <input className={styles.input} value={to} onChange={(e) => setTo(e.target.value)} placeholder="addr1..." aria-label="recipient address" />

      <label className={styles.label}>Amount (ADA)</label>
      <input className={styles.input} type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} step="0.01" min="0.000001" aria-label="amount" />

      <label className={styles.label}>Note (optional)</label>
      <input className={styles.input} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Payment note" aria-label="note" />

      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        <button className={styles.btnPrimary} onClick={() => setPreviewOpen(true)} disabled={!connected}>Preview</button>
        <button className={styles.btnGhost} onClick={() => { setTo(''); setAmount(0.1); setNote(''); }}>Reset</button>
      </div>

      {previewOpen && (
        <div className={styles.preview} role="dialog" aria-modal>
          <h4>Preview</h4>
          <div>To: <code>{to}</code></div>
          <div>Amount: {amount} ADA</div>
          <div>Estimated fee: {feeEstimateAda} ADA</div>
          <div style={{ marginTop: 12 }}>
            <button className={styles.btnPrimary} onClick={confirmSend} disabled={loading}>{loading ? 'Sending...' : 'Confirm & Send'}</button>
            <button className={styles.btnGhost} onClick={() => setPreviewOpen(false)} style={{ marginLeft: 8 }}>Cancel</button>
          </div>
        </div>
      )}

      {txHash && (
        <div style={{ marginTop: 12 }}>
          Receipt: <a href={getExplorerLink(txHash)} target="_blank" rel="noreferrer">View transaction</a>
        </div>
      )}

      {toast && <TxToast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
    </div>
  );
}

function getExplorerLink(txHash?: string | null) {
  const network = (process && (process.env as any)?.NEXT_PUBLIC_NETWORK) || 'Preprod';
  if (!txHash) return '#';
  if (network === 'Mainnet') return `https://cardanoscan.io/tx/${txHash}`;
  // Testnet explorers vary; using preview Cardano test explorer pattern
  return `https://preview.cardanoscan.io/transaction/${txHash}`;
}
