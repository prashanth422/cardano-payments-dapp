"use client";
/**
 * useWallet.tsx
 * WalletProvider + useWallet hook for NeuraNodePay
 *
 * FINAL NOTES:
 * - Required env: NEXT_PUBLIC_BLOCKFROST_KEY (read-only) to query balances from Blockfrost
 * - For production: add a server-side proxy for Blockfrost calls to hide keys and reduce rate limiting.
 * - This hook uses createLucid from /blockchain/lucidClient and CIP-30 flows from /blockchain/wallet.
 */

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createLucid } from '../../blockchain/lucidClient';
import { detectWallets, enableWallet, getAddressFromProvider, submitSignedTx } from '../../blockchain/wallet';
import type { Cip30Provider } from '../../blockchain/wallet';
import { isBech32, adaToLovelace } from '../../blockchain/utils';

type ProviderName = 'nami' | 'lace' | 'eternl' | string;

export type TxResult = { txHash: string };

export interface WalletContextType {
  connected: boolean;
  providerName?: ProviderName | null;
  address?: string | null;
  shortAddress?: string | null;
  loading: boolean;
  balance?: number | null; // ADA
  lastTx?: string | null;
  connect: (name?: ProviderName) => Promise<void>;
  disconnect: () => void;
  sendAda: (to: string, ada: number, metadata?: any) => Promise<TxResult>;
  getUtxos: (address: string) => Promise<any[]>; // UTXO shapes vary by provider
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function useWallet(): WalletContextType {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error('useWallet must be used inside WalletProvider');
  return ctx;
}

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [providerName, setProviderName] = useState<ProviderName | null>(typeof window !== 'undefined' ? (sessionStorage.getItem('neura_provider') as ProviderName | null) : null);
  const [providerApi, setProviderApi] = useState<Cip30Provider | null>(null);
  const [lucid, setLucid] = useState<any | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [connected, setConnected] = useState(false);
  const [lastTx, setLastTx] = useState<string | null>(null);
  const [balance, setBalance] = useState<number | null>(null);

  // Try auto-reconnect if providerName is set in sessionStorage
  useEffect(() => {
    async function tryReconnect() {
      if (!providerName) return;
      try {
        setLoading(true);
        const api = await enableWallet(providerName);
        if (api) {
          const lucidInstance = await createLucid(api);
          setProviderApi(api);
          setLucid(lucidInstance);
          const addr = await getAddressFromProvider(api);
          setAddress(addr);
          setConnected(true);
          await refreshBalance(addr, lucidInstance);
        }
      } catch (err) {
        console.warn('auto-reconnect failed', err);
        disconnect();
      } finally {
        setLoading(false);
      }
    }
    tryReconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const connect = async (name?: ProviderName) => {
    const available = detectWallets().available;
    const desired = name || (available.includes('lace') ? 'lace' : available[0]);
    if (!desired) throw new Error('No wallet providers found in this browser.');

    setLoading(true);
    try {
      const api = await enableWallet(desired);
      if (!api) throw new Error('Could not enable wallet');

      // create lucid and attach provider
      const lucidInstance = await createLucid(api);

      const addr = await getAddressFromProvider(api);

      setProviderName(desired);
      try { sessionStorage.setItem('neura_provider', desired); } catch (e) {}

      setProviderApi(api);
      setLucid(lucidInstance);
      setAddress(addr);
      setConnected(true);

      // attempt to refresh balance
      await refreshBalance(addr, lucidInstance);
    } catch (err) {
      disconnect();
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const disconnect = () => {
    setProviderApi(null);
    setProviderName(null);
    setAddress(null);
    setConnected(false);
    setLucid(null);
    setLastTx(null);
    setBalance(null);
    try { sessionStorage.removeItem('neura_provider'); } catch (e) {}
  };

  async function refreshBalance(addr?: string | null, lucidInstance?: any) {
    try {
      if (!addr) return;

      // Simple direct Blockfrost query using NEXT_PUBLIC_BLOCKFROST_KEY (client-side). For production, use server proxy.
      const key = (process && (process.env as any)?.NEXT_PUBLIC_BLOCKFROST_KEY) || '';
      if (!key) {
        setBalance(null);
        return;
      }

      const rawNetwork = (process && (process.env as any)?.NEXT_PUBLIC_NETWORK) || 'Preprod';
      const base = rawNetwork === 'Mainnet' ? 'https://cardano-mainnet.blockfrost.io/api/v0' : rawNetwork === 'Preview' ? 'https://cardano-preview.blockfrost.io/api/v0' : 'https://cardano-preprod.blockfrost.io/api/v0';

      // Use Blockfrost accounts endpoint to fetch total balance
      const resp = await fetch(`${base}/addresses/${addr}/total`, { headers: { project_id: key } });
      if (!resp.ok) return setBalance(null);
      const data = await resp.json();

      // data includes supply/quantity mapping - find 'lovelace' entry
      const lovelaceEntry = (data || []).find((d: any) => d.unit === 'lovelace');
      if (!lovelaceEntry) return setBalance(0);
      const ada = Number(lovelaceEntry.quantity) / 1_000_000;
      setBalance(ada);
    } catch (err) {
      console.warn('refreshBalance error', err);
      setBalance(null);
    }
  }

  async function getUtxos(addr: string) {
    try {
      // Many providers & Lucid expose UTXO retrieval. We'll try lucid first
      if (lucid && typeof lucid.utxos === 'function') {
        const utxos = await lucid.utxos(addr);
        return utxos;
      }

      // Fallback: use Blockfrost addresses/{addr}/utxos (client-side key required)
      const key = (process && (process.env as any)?.NEXT_PUBLIC_BLOCKFROST_KEY) || '';
      const rawNetwork = (process && (process.env as any)?.NEXT_PUBLIC_NETWORK) || 'Preprod';
      const base = rawNetwork === 'Mainnet' ? 'https://cardano-mainnet.blockfrost.io/api/v0' : rawNetwork === 'Preview' ? 'https://cardano-preview.blockfrost.io/api/v0' : 'https://cardano-preprod.blockfrost.io/api/v0';
      if (!key) return [];
      const resp = await fetch(`${base}/addresses/${addr}/utxos`, { headers: { project_id: key } });
      if (!resp.ok) return [];
      return await resp.json();
    } catch (err) {
      console.warn('getUtxos error', err);
      return [];
    }
  }

  async function sendAda(to: string, ada: number, metadata?: any): Promise<TxResult> {
    if (!connected || !lucid || !providerApi) throw new Error('Wallet not connected');
    if (!isBech32(to)) throw new Error('Invalid recipient address');
    if (typeof ada !== 'number' || ada <= 0) throw new Error('Invalid amount');

    setLoading(true);
    try {
      const lovelace = adaToLovelace(ada).toString();

      // Recommended Lucid flow (v0.x): newTx().payToAddress(...).complete().sign().complete().submit()
      // We'll attempt the commonly supported flows and catch errors to provide robust UX.

      // Try newTx / complete pattern
      try {
        const tx = await (lucid as any).newTx().payToAddress(to, { lovelace }).complete();
        // sign() and submit() chain
        // Note: Some Lucid versions expect separate sign/build calls; adjust if your lucd package differs.
        const signed = await (tx as any).sign().complete();
        const result = await (signed as any).submit();
        setLastTx(result as string);
        // update balance
        await refreshBalance(address, lucid);
        return { txHash: result };
      } catch (err) {
        // Fallback to building raw tx and asking provider to sign + submit via backend
        try {
          // build unsigned tx
          const unsigned = await (lucid as any).newTx().payToAddress(to, { lovelace }).build();
          // ask provider to sign
          if (!providerApi || typeof providerApi.signTx !== 'function') throw new Error('Provider cannot sign');
          const signedHex = await providerApi.signTx(unsigned);

          // submit using provider or lucid
          const txHash = await submitSignedTx(lucid, providerApi, signedHex);
          setLastTx(txHash);
          // update balance
          await refreshBalance(address, lucid);
          return { txHash };
        } catch (inner) {
          throw inner;
        }
      }
    } finally {
      setLoading(false);
    }
  }

  const value = useMemo(() => ({
    connected,
    providerName: providerName || undefined,
    address: address || undefined,
    shortAddress: address ? `${address.slice(0, 8)}...${address.slice(-8)}` : undefined,
    loading,
    balance,
    lastTx,
    connect,
    disconnect,
    sendAda,
    getUtxos,
  }), [connected, providerName, address, loading, balance, lastTx]);

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}
