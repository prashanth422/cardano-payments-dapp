"use client";
/**
 * TransactionsTable.tsx
 * Client component: shows recent transactions for a wallet address.
 *
 * Notes:
 * - By default this calls /api/blockfrost/txs?address=... which should be implemented server-side.
 * - For demo or low-volume reads, you can call Blockfrost directly from the frontend using NEXT_PUBLIC_BLOCKFROST_KEY.
 * - For production, always use a server-side proxy to hide keys and avoid rate limits.
 */

import React, { useEffect, useState } from 'react';
import styles from '../styles/table.module.css';

type Transaction = {
  hash: string;
  amountAda: number;
  block_time?: number;
  status?: 'confirmed'|'pending';
};

export default function TransactionsTable({ address }: { address: string }) {
  const [txs, setTxs] = useState<Transaction[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!address) return setTxs([]);
    setLoading(true);
    setError(null);

    // Prefer backend proxy: /api/blockfrost/address/:address/txs
    fetch(`/api/blockfrost/address/${encodeURIComponent(address)}/txs`)
      .then(async (res) => {
        if (!res.ok) throw new Error(await res.text());
        return res.json();
      })
      .then((data) => {
        // normalize for table
        const normalized: Transaction[] = (data || []).map((d: any) => ({
          hash: d.hash || d.tx_hash || d.c || '',
          amountAda: Number(d.amount_ada ?? d.amount ?? 0),
          block_time: d.block_time || d.time || d?.block_time,
          status: d.block_time ? 'confirmed' : 'pending',
        }));
        setTxs(normalized);
      })
      .catch((err) => setError(String(err?.message ?? err)))
      .finally(() => setLoading(false));
  }, [address]);

  if (!address) return <div className={styles.muted}>Connect a wallet to view transactions</div>;

  return (
    <div className={styles.tableWrap}>
      <div className={styles.headerRow}>
        <div>Date</div>
        <div>Tx Hash</div>
        <div>Amount (ADA)</div>
        <div>Status</div>
      </div>

      {loading && <div className={styles.row}><div>Loading...</div></div>}
      {error && <div className={styles.row}><div className={styles.error}>{error}</div></div>}

      {txs && txs.length === 0 && <div className={styles.row}><div className={styles.muted}>No transactions found</div></div>}

      {txs && txs.map((t) => (
        <div key={t.hash} className={styles.row}>
          <div>{t.block_time ? new Date(t.block_time * 1000).toLocaleString() : '—'}</div>
          <div><a href={getExplorerForHash(t.hash)} target="_blank" rel="noreferrer" className={styles.link}>{shortHash(t.hash)}</a></div>
          <div>{t.amountAda.toFixed(6)}</div>
          <div><span className={t.status === 'confirmed' ? styles.statusOk : styles.statusPending}>{t.status}</span></div>
        </div>
      ))}
    </div>
  );
}

function shortHash(h: string) { return `${h.slice(0,8)}...${h.slice(-8)}`; }
function getExplorerForHash(hash: string) {
  const network = (process && (process.env as any)?.NEXT_PUBLIC_NETWORK) || 'Preprod';
  if (network === 'Mainnet') return `https://cardanoscan.io/tx/${hash}`;
  return `https://preview.cardanoscan.io/transaction/${hash}`;
}
