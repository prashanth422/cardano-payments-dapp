"use client";
import React from 'react';
import { useWallet } from '../lib/useWallet';
import styles from '../styles/wallet.module.css';

/**
 * WalletConnector
 * Cardano-themed wallet UI for connecting CIP-30 wallets.
 * Shows detected wallets (Lace / Nami) and connect CTAs.
 */
export default function WalletConnector() {
  const { connected, providerName, address, connect, disconnect, loading } = useWallet();

  const detected = (typeof window !== 'undefined' && (window as any).cardano) ? Object.keys((window as any).cardano) : [];

  return (
    <div className={styles.connectorCard} role="region" aria-label="Wallet connector">
      <div className={styles.header}>
        <div className={styles.title}>Wallet</div>
        <div className={styles.small}>Cardano</div>
      </div>

      <div className={styles.walletList} aria-hidden={detected.length === 0}>
        {detected.length === 0 && (
          <div className="notice">No CIP-30 wallets detected in this browser. Install <a href="https://lace.io" target="_blank" rel="noreferrer">Lace</a> or <a href="https://namiwallet.io" target="_blank" rel="noreferrer">Nami</a>.</div>
        )}

        {detected.includes('lace') && (
          <button className={styles.btnPrimary} aria-label="Connect Lace" onClick={() => connect('lace')} disabled={loading}>
            Connect Lace
          </button>
        )}

        {detected.includes('nami') && !detected.includes('lace') && (
          <button className={styles.btnPrimary} aria-label="Connect Nami" onClick={() => connect('nami')} disabled={loading}>
            Connect Nami
          </button>
        )}

        {detected.length > 0 && !detected.includes('lace') && !detected.includes('nami') && (
          <button className={styles.btnGhost} aria-label="Connect first detected wallet" onClick={() => connect(detected[0])} disabled={loading}>
            Connect {detected[0]}
          </button>
        )}
      </div>

      {connected && (
        <div className={styles.connected} style={{ marginTop: 12 }}>
          <span className={styles.dot} aria-hidden />
          <div>
            <div className={styles.address} title={address}>{address ? `${address.slice(0, 8)}...${address.slice(-8)}` : '(loading)'}</div>
            <div className={styles.small}>Connected: <strong>{providerName}</strong></div>
          </div>

          <div style={{ marginLeft: 'auto' }}>
            <button className={styles.btnGhost} aria-label="Disconnect wallet" onClick={disconnect}>Disconnect</button>
          </div>
        </div>
      )}
    </div>
  );
}
