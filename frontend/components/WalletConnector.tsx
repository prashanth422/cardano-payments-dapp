"use client";
import React, { useEffect, useState } from "react";
import type { Cip30Api } from "../../blockchain/wallet";
import { detectWallets, enableWallet, getAddressFromApi } from "../../blockchain/wallet";

export default function WalletConnector() {
  const [wallets, setWallets] = useState<string[]>([]);
  const [connected, setConnected] = useState(false);
  const [address, setAddress] = useState<string | null>(null);
  const [activeName, setActiveName] = useState<string | null>(null);
  const [api, setApi] = useState<Cip30Api | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setWallets(detectWallets());
  }, []);

  async function connect(name: string) {
    try {
      const a = await enableWallet(name);
      if (!a) return;
      setApi(a);
      setActiveName(name);
      setConnected(true);
      const addr = await getAddressFromApi(a);
      if (addr) setAddress(addr);
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="wallet-connector">
      <h4>Wallet</h4>
      <div className="wallet-list">
        {wallets.length === 0 && <div className="notice">No CIP-30 wallets detected in this browser.</div>}
        {wallets.map((w) => (
          <button key={w} className="btn" onClick={() => connect(w)}>
            Connect {w}
          </button>
        ))}
      </div>

      {connected && (
        <div className="wallet-info">
          <div>Connected: <strong>{activeName}</strong></div>
          <div>Address: <code>{address || "(loading)"}</code></div>
        </div>
      )}
    </div>
  );
}
