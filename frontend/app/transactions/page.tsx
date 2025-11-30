"use client";
/**
 * Transactions page — shows recent transactions for connected wallet
 * Required env: NEXT_PUBLIC_BLOCKFROST_KEY, NEXT_PUBLIC_NETWORK
 * For high-volume or production, use a backend proxy for Blockfrost.
 */
import React from 'react';
import TransactionsTable from '../../components/TransactionsTable';
import { useWallet } from '../../lib/useWallet';
import styles from '../../styles/layout.module.css';

export default function TransactionsPage() {
  const { address } = useWallet();

  return (
    <div className={styles.pageWrap}>
      <h1>Recent Transactions</h1>
      <p className={styles.muted}>Transactions for your connected wallet. Showing last 20 transactions.</p>

      <div style={{ marginTop: 16 }}>
        <TransactionsTable address={address || ''} />
      </div>
    </div>
  );
}
