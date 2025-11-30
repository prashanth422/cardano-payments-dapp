"use client";
/**
 * ReceiptCard.tsx
 * Props: { txHash: string }
 * Fetches transaction detail via Blockfrost (via backend proxy preferred)
 */
import React, { useEffect, useState } from 'react';
import styles from '../styles/table.module.css';

export default function ReceiptCard({ txHash }: { txHash: string }) {
  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!txHash) return;
    setLoading(true);
    setError(null);
    fetch(`/api/blockfrost/tx/${encodeURIComponent(txHash)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error(await res.text());
        return res.json();
      })
      .then((json) => setData(json))
      .catch((err) => setError(String(err?.message ?? err)))
      .finally(() => setLoading(false));
  }, [txHash]);

  return (
    <div className={styles.card} style={{ padding: 12 }}>
      {loading && <div className={styles.muted}>Loading receipt...</div>}
      {error && <div className={styles.error}>{error}</div>}
      {data && (
        <div>
          <div style={{ fontWeight: 700 }}>{shortHash(txHash)}</div>
          <div style={{ fontSize: 12, color: '#6B7280' }}>{data?.block_time ? new Date(data.block_time * 1000).toLocaleString() : 'unconfirmed'}</div>
          <div style={{ marginTop: 8 }}>
            <div>Amount: {formatAmount(data)}</div>
            <div>Status: {data?.block_time ? 'Confirmed' : 'Pending'}</div>
            <div style={{ marginTop: 8 }}><a href={getExplorerForHash(txHash)} target="_blank" rel="noreferrer">View in explorer</a></div>
          </div>
        </div>
      )}
    </div>
  );
}

function shortHash(h: string) { return `${h.slice(0,8)}...${h.slice(-8)}`; }
function getExplorerForHash(hash: string) {
  const network = (process && (process.env as any)?.NEXT_PUBLIC_NETWORK) || 'Preprod';
  if (network === 'Mainnet') return `https://cardanoscan.io/tx/${hash}`;
  return `https://preview.cardanoscan.io/transaction/${hash}`;
}

function formatAmount(data: any) {
  try {
    // Blockfrost returns a 'amount' array; find lovelace
    const amount = (data?.amount || []).find((a: any) => a.unit === 'lovelace');
    if (!amount) return '0 ADA';
    return `${(Number(amount.quantity) / 1_000_000).toFixed(6)} ADA`;
  } catch (e) {
    return '0 ADA';
  }
}
