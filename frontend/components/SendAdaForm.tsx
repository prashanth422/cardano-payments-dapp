"use client";
import React, { useState } from "react";
import { attachWalletToLucid, sendAda } from "../lib/walletHelpers";

export default function SendAdaForm() {
  const [walletName, setWalletName] = useState<string>("nami");
  const [to, setTo] = useState<string>("");
  const [amount, setAmount] = useState<number>(0.1);
  const [status, setStatus] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);

  async function handleSend() {
    setStatus("Connecting to wallet...");
    try {
      const attached = await attachWalletToLucid(walletName);
      if (!attached) throw new Error("Could not enable wallet. Please ensure a CIP-30 wallet extension is available and unlocked.");

      setStatus("Building & signing transaction...");
      try {
        const result = await sendAda({ lucid: attached.lucid, walletApi: attached.walletApi, toAddress: to, lovelace: amount });
        setStatus("Submitted — waiting for hash...");
        setTxHash(result as string);
        setStatus("Success");
      } catch (err) {
        // Fallback: attempt to sign with the wallet directly, then POST to backend submit endpoint
        setStatus("Direct submit failed, attempting backend submission fallback...");
        // Build a minimal unsigned tx with lucid and ask wallet to sign if possible
        // Because Lucid variations differ, we try wallet.signTx if provided
        const lucid = attached.lucid;
        const walletApi = attached.walletApi as any;
        try {
          // Build raw tx via lucid (older build() path)
          const unsigned = await (lucid as any).newTx().payToAddress(to, { lovelace: (Number(amount) * 1_000_000).toString() }).build();
          // sign via CIP-30 wallet
          const signedHex = await walletApi.signTx(unsigned);

          // POST to backend
          const response = await fetch('/api/cardano/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ signedTxHex: signedHex }) });
          const json = await response.json();
          if (response.ok && json.txHash) {
            setTxHash(json.txHash);
            setStatus('Success (backend submission)');
          } else {
            throw new Error(json?.error || JSON.stringify(json));
          }
        } catch (innerErr) {
          throw innerErr;
        }
      }
    } catch (err: any) {
      setStatus(`Failed: ${String(err?.message ?? err)}`);
      setTxHash(null);
    }
  }

  return (
    <div className="send-ada card">
      <h4>Send ADA</h4>
      <label>Wallet</label>
      <select value={walletName} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setWalletName(e.target.value)}>
        <option value="nami">Nami</option>
        <option value="lace">Lace</option>
        <option value="eternl">Eternl</option>
      </select>

      <label>To address</label>
      <input value={to} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTo(e.target.value)} placeholder="addr_..." />

      <label>Amount (ADA)</label>
      <input type="number" value={amount} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAmount(Number(e.target.value))} step="0.01" min="0.000001" />

      <div style={{ marginTop: 12 }}>
        <button className="btn" onClick={handleSend}>Send {amount} ADA</button>
      </div>

      {status && <div style={{ marginTop: 8 }}><strong>Status:</strong> {status}</div>}
      {txHash && (
        <div style={{ marginTop: 8 }}>
          <strong>Tx hash:</strong> <code>{txHash}</code>
        </div>
      )}
    </div>
  );
}
