"use client";
/**
 * Merchant Dashboard
 * Required env: NEXT_PUBLIC_BLOCKFROST_KEY, NEXT_PUBLIC_NETWORK
 * This page shows a summary of merchant receipts and has a UI-only Create Invoice button.
 */
import React, { useEffect, useState } from 'react';
import styles from '../../styles/layout.module.css';
import ReceiptCard from '../../components/ReceiptCard';

export default function MerchantPage() {
  const [summary, setSummary] = useState<{ totalAda: number; count: number } | null>(null);
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    // In a production app, you'd fetch from your backend. Here we try to fetch via /api or fallback to mock.
    async function load() {
      try {
        const resp = await fetch('/api/merchant/summary');
        if (resp.ok) {
          const json = await resp.json();
          setSummary({ totalAda: json.totalAda ?? 0, count: json.count ?? 0 });
          setRecent(json.recent ?? []);
          return;
        }
      } catch (e) {
        // ignore - fallback to mock
      }

      // Fallback mock data
      setSummary({ totalAda: 12.42, count: 8 });
      setRecent(['txhash1mock', 'txhash2mock', 'txhash3mock']);
    }
    load();
  }, []);

  return (
    <div className={styles.pageWrap}>
      <h1>Merchant Dashboard</h1>
      <p className={styles.muted}>Overview of your merchant account — totals and recent receipts.</p>

      <div style={{ display: 'flex', gap: 18, marginTop: 18 }}>
        <div className={styles.card} style={{ padding: 18 }}>
          <div style={{ color: '#6B7280' }}>Total received</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: '#0033AD' }}>{summary ? `${summary.totalAda} ADA` : '—'}</div>
          <div style={{ color: '#6B7280', marginTop: 8 }}>{summary ? `${summary.count} transactions` : '—'}</div>
          <div style={{ marginTop: 12 }}>
            <button className="btn" aria-label="create-invoice">Create Invoice</button>
          </div>
        </div>

        <div style={{ flex: 1 }}>
          <h3>Recent receipts</h3>
          <div style={{ display: 'grid', gap: 10 }}>
            {recent.length === 0 ? (
              <div className={styles.muted}>No receipts yet</div>
            ) : (
              recent.slice(0, 3).map((tx) => <ReceiptCard key={tx} txHash={tx} />)
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
