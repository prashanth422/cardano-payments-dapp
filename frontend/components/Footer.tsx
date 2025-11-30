"use client";
import React from 'react';
import styles from '../styles/layout.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>© {new Date().getFullYear()} NeuraNodePay — Cardano Powered</div>
    </footer>
  );
}
