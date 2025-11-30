"use client";
/**
 * Settings page
 * Required env: NEXT_PUBLIC_BLOCKFROST_KEY, NEXT_PUBLIC_NETWORK
 */
import React, { useState } from 'react';
import styles from '../../styles/settings.module.css';
import WalletConnector from '../../components/WalletConnector';
import { useWallet } from '../../lib/useWallet';

export default function SettingsPage() {
  const { connected, address, providerName, disconnect } = useWallet();
  const [network, setNetwork] = useState((process && (process.env as any)?.NEXT_PUBLIC_NETWORK) || 'Preprod');
  const [notifications, setNotifications] = useState(true);

  return (
    <div className={styles.settingsWrap}>
      <h1>Settings</h1>
      <p className={styles.muted}>Application and wallet settings for NeuraNodePay.</p>

      <div className={styles.grid}>
        <div className={styles.cardSmall}>
          <div className={styles.sectionTitle}>Network</div>
          <select value={network} onChange={(e) => setNetwork(e.target.value)}>
            <option>Preprod</option>
            <option>Preview</option>
            <option>Mainnet</option>
          </select>
        </div>

        <div className={styles.cardSmall}>
          <div className={styles.sectionTitle}>Wallet</div>
          {connected && address ? (
            <div>
              <div>Provider: <strong>{providerName}</strong></div>
              <div>Address: <code>{address}</code></div>
              <div style={{ marginTop: 8 }}>
                <button className="btn" onClick={() => navigator.clipboard?.writeText(address || '')}>Copy address</button>
                <button className="btn" style={{ marginLeft: 8 }} onClick={() => disconnect()}>Disconnect</button>
              </div>
            </div>
          ) : (
            <div>
              <div className={styles.muted}>No wallet connected</div>
              <div style={{ marginTop: 12 }}><WalletConnector /></div>
            </div>
          )}
        </div>

        <div className={styles.cardSmall}>
          <div className={styles.sectionTitle}>Notifications</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <label className={styles.switch}>
              <input type="checkbox" checked={notifications} onChange={(e) => setNotifications(e.target.checked)} />
              <span className={styles.slider}></span>
            </label>
            <div className={styles.muted}>Receive push notifications for incoming txs</div>
          </div>
        </div>
      </div>
    </div>
  );
}
