/*
 * wallet.ts
 * CIP-30 wallet detection + helper functions for Nami / Lace / Eternl etc.
 * Designed for browser-side usage in the Next.js frontend.
 */

import type { Lucid } from "lucid-cardano";

export type Cip30WalletName = "nami" | "lace" | "eternl" | "flint" | string;

export interface Cip30Api {
  enable: () => Promise<any>;
  isEnabled?: () => Promise<boolean>;
  getUsedAddresses?: () => Promise<string[]>;
  getChangeAddress?: () => Promise<string>;
  signTx?: (tx: string, partial?: boolean) => Promise<string>;
  submitTx?: (tx: string) => Promise<string>;
  getNetworkId?: () => Promise<number>;
}

declare global {
  interface Window {
    cardano?: Record<string, { api?: Cip30Api; isEnabled?: () => Promise<boolean>; enable?: () => Promise<any> }>;
  }
}

export function detectWallets(): Cip30WalletName[] {
  if (typeof window === "undefined" || !window.cardano) return [];
  return Object.keys(window.cardano) as Cip30WalletName[];
}

export async function enableWallet(walletName: Cip30WalletName): Promise<Cip30Api | null> {
  if (typeof window === "undefined" || !window.cardano) return null;
  const wallet = (window.cardano as any)[walletName];
  if (!wallet || typeof wallet.enable !== "function") return null;
  const api = await wallet.enable();
  return api as Cip30Api;
}

export async function getAddressFromApi(api: Cip30Api): Promise<string | null> {
  // try several methods: getUsedAddresses, getChangeAddress, experimental getRewardAddresses
  try {
    if (api.getChangeAddress) {
      const addr = await api.getChangeAddress();
      if (addr) return addr;
    }

    if (api.getUsedAddresses) {
      const used = await api.getUsedAddresses();
      if (used && used.length > 0) return used[0];
    }

    // Fallbacks
    return null;
  } catch (err) {
    console.error("getAddressFromApi error", err);
    return null;
  }
}

/**
 * Utility: sign transaction via CIP-30 wallet API and optionally submit via Lucid
 * @param api CIP-30 wallet API (from enable)
 * @param txHex transaction serialized as hex
 */
export async function signTxWithCip30(api: Cip30Api, txHex: string, partial = false): Promise<string> {
  if (!api.signTx) throw new Error("Wallet does not support signTx");
  return api.signTx(txHex, partial);
}

/**
 * Submit a serialized hex tx via Lucid instance
 */
export async function submitTx(lucid: Lucid, signedTxHex: string): Promise<string> {
  // lucic.submitTx expects a hex string
  return await lucid.submitTx(signedTxHex);
}

export default {
  detectWallets,
  enableWallet,
  getAddressFromApi,
  signTxWithCip30,
  submitTx,
};
