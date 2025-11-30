/**
 * Home Page
 * Required env: NEXT_PUBLIC_BLOCKFROST_KEY, NEXT_PUBLIC_NETWORK
 * Note: uses lucid-cardano at runtime. Make sure lucid-cardano version matches code expectations.
 * For production, prefer server-side Blockfrost proxy to avoid exposing your project key to the client.
 */

import React from 'react';
import Image from 'next/image';
import WalletConnector from '../components/WalletConnector';
import SendAdaFlow from '../components/SendAdaFlow';
import styles from '../styles/hero.module.css';

export default function Home() {
  return (
    <div className={styles.heroWrap}>
      <section className={styles.heroInner}>
        <div className={styles.heroLeft}>
          <h1 className={styles.title}>NeuraNodePay</h1>
          <p className={styles.subtitle}>Secure ADA payments. Non-custodial. Powered by Cardano.</p>

          <div className={styles.ctaRow}>
            <a href="/payment" className={styles.primaryBtn} aria-label="Send Payment">Send Payment</a>
            <a href="/merchant" className={styles.secondaryBtn} aria-label="Merchant Dashboard">Merchant Dashboard</a>
          </div>

          <div style={{ marginTop: 22 }}>
            <WalletConnector />
          </div>
        </div>

        <div className={styles.heroRight}>
          <Image src="/hero-illustration.svg" alt="Cardano payment illustration" width={560} height={320} />
        </div>
      </section>

      <section className={styles.tagline}>
        Secure ADA payments. Non-custodial. Powered by Cardano.
      </section>

      <section style={{ marginTop: 36, display: 'flex', gap: 18, justifyContent: 'center' }}>
        <div style={{ width: 520 }}>
          <SendAdaFlow />
        </div>
      </section>
    </div>
  );
}
import React from "react";
import WalletConnector from "../components/WalletConnector";
import SendAdaForm from "../components/SendAdaForm";

export default function Home() {
  return (
    <div className="hero">
      <section className="hero-inner">
        <div className="hero-left">
          <h1 className="title">NeuraNodePay</h1>
          <p className="lead">Cardano-native payments and wallet-powered experiences, built with security and UX-first design.</p>

          <div style={{ marginTop: 24 }}>
            <WalletConnector />
          </div>

          <div style={{ marginTop: 24 }}>
            <SendAdaForm />
          </div>
        </div>
        <div className="hero-right">
          <div className="card">
            <h3>Quick links</h3>
            <ul>
              <li>Connect a CIP-30 wallet (Lace / Nami / Eternl)</li>
              <li>Query balances via Blockfrost</li>
              <li>Sign & submit transactions</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
