"use client";
import React from 'react';
import { useWallet } from '../lib/useWallet';
import styles from '../styles/wallet.module.css';

export default function WalletStatusBar() {
  const { connected, address, disconnect } = useWallet();

  if (!connected) return <div style={{ opacity: 0.6, fontSize: 13 }}>Not connected</div>;

  const short = address ? `${address.slice(0, 6)}...${address.slice(-6)}` : '—';

  function viewInExplorer() {
    if (!address) return;
    const network = (process && (process.env as any)?.NEXT_PUBLIC_NETWORK) || 'Preprod';
    const txUrl = network === 'Mainnet' ? `https://cardanoscan.io/address/${address}` : `https://preview.cardanoscan.io/address/${address}`;
    window.open(txUrl, '_blank');
  }

  return (
    <div className={styles.statusBar} role="status" aria-label="Wallet status">
      <div style={{ fontWeight: 700 }}>{short}</div>
      <div style={{ opacity: 0.7, fontSize: 12 }}>
        <button className={styles.btnGhost} onClick={() => viewInExplorer()} aria-label="View in explorer">View</button>
        <button className={styles.btnGhost} onClick={disconnect} aria-label="Disconnect wallet">Disconnect</button>
      </div>
    </div>
  );
}
