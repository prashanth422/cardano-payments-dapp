"use client";
/**
 * Payment / Send ADA page
 * Client component that renders a full SendAdaFlow
 * Required env: NEXT_PUBLIC_BLOCKFROST_KEY, NEXT_PUBLIC_NETWORK
 */
import React from 'react';
import SendAdaFlow from '../../components/SendAdaFlow';
import styles from '../../styles/payment.module.css';

export default function PaymentPage() {
  return (
    <div className={styles.pageWrap}>
      <h1>Send ADA</h1>
      <p className={styles.muted}>Send ADA quickly and securely using your CIP-30 wallet (Lace, Nami, Eternl).</p>
      <div style={{ maxWidth: 640 }}>
        <SendAdaFlow />
      </div>
    </div>
  );
}
