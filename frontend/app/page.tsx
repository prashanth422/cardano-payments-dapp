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
