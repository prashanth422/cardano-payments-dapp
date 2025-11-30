"use client";
import React from 'react';
import Link from 'next/link';
import styles from '../styles/layout.module.css';
import WalletStatusBar from './WalletStatusBar';

export default function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <div className={styles.logo}>
          <Link href="/">NeuraNodePay</Link>
        </div>

        <nav className={styles.nav} aria-label="Main navigation">
          <Link href="/">Home</Link>
          <Link href="/payment">Payment</Link>
          <Link href="/transactions">Transactions</Link>
          <Link href="/merchant">Merchant</Link>
          <Link href="/settings">Settings</Link>
        </nav>

        <div className={styles.headerRight}>
          <WalletStatusBar />
        </div>
      </div>
    </header>
  );
}
