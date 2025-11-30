/*
 * wallet.ts
 *
 * FINAL NOTES:
 * - Required: run in browser environment where CIP-30 wallets (Lace, Nami, Eternl) expose window.cardano
 * - This file uses client-side NEXT_PUBLIC_BLOCKFROST_KEY (read-only) for Lucid; do NOT store secrets here
 * - Check lucid-cardano version compatibility. The createLucid / submit helpers live in ../blockchain/lucidClient.ts
 *
 * Exports (core):
 * - detectWallets(): { lace?, nami?, available: string[] }
 * - enableWallet(name): Promise<providerApi | null>
 * - getAddressFromProvider(provider): Promise<string | null>
 * - submitSignedTx(lucidInstance, provider, signedHex): Promise<string>
 */

type LucidInstance = any; // runtime Lucid object

export type Cip30Provider = {
  enable?: () => Promise<any>;
  isEnabled?: () => Promise<boolean>;
  getUsedAddresses?: () => Promise<string[]>;
  getChangeAddress?: () => Promise<string>;
  getRewardAddresses?: () => Promise<string[]>;
  signTx?: (txHex: string, partial?: boolean) => Promise<string>;
  submitTx?: (txHex: string) => Promise<string>;
  onAccountChange?: (cb: (addresses: string[]) => void) => void;
  name?: string;
  api?: any;
  [key: string]: any;
};

/**
 * detectWallets
 * Runtime CIP-30 detection. Returns a best-effort listing of available providers.
 */
export function detectWallets(): { lace?: any; nami?: any; available: string[] } {
  if (typeof window === 'undefined' || !('cardano' in window)) return { available: [] };
  const cardano = (window as any).cardano || {};
  const available = Object.keys(cardano).filter((k) => typeof cardano[k] !== 'undefined');
  return { lace: cardano.lace, nami: cardano.nami, available };
}

/**
 * enableWallet
 * Normalized enable flow. Accepts a wallet name ("lace" | "nami" | other) and returns the provider API or null.
 * Example: const api = await enableWallet('nami');
 */
export async function enableWallet(name: 'lace' | 'nami' | string): Promise<Cip30Provider | null> {
  if (typeof window === 'undefined' || !('cardano' in window)) return null;
  const cardano = (window as any).cardano || {};
  const candidate = cardano[name];
  if (!candidate) return null;

  try {
    // Some providers expose enable() directly
    if (typeof candidate.enable === 'function') {
      const api = await candidate.enable();
      return api as Cip30Provider;
    }

    // Some providers provide an 'api' property already
    if (candidate.api) return candidate.api as Cip30Provider;

    // Fallback: return the raw object
    return candidate as Cip30Provider;
  } catch (err) {
    console.error('enableWallet error', err);
    return null;
  }
}

/**
 * getAddressFromProvider
 * Returns a single address string from a provider via getChangeAddress() / getUsedAddresses() or reward address.
 */
export async function getAddressFromProvider(provider: Cip30Provider | null): Promise<string | null> {
  try {
    if (!provider) return null;

    if (typeof provider.getChangeAddress === 'function') {
      const ca = await provider.getChangeAddress();
      if (ca) return ca;
    }

    if (typeof provider.getUsedAddresses === 'function') {
      const used = await provider.getUsedAddresses();
      if (Array.isArray(used) && used.length > 0) return used[0];
    }

    if (typeof provider.getRewardAddresses === 'function') {
      const r = await provider.getRewardAddresses();
      if (Array.isArray(r) && r.length > 0) return r[0];
    }

    return null;
  } catch (err) {
    console.error('getAddressFromProvider error', err);
    return null;
  }
}

/**
 * submitSignedTx
 * Attempt to submit via provider (if available) and fallback to lucid submit via lucidInstance.
 */
export async function submitSignedTx(lucidInstance: LucidInstance | null, provider: Cip30Provider | null, signedTxHex: string): Promise<string> {
  try {
    if (provider && typeof provider.submitTx === 'function') {
      // Some wallets expose a direct submit API
      return await provider.submitTx(signedTxHex);
    }
  } catch (err) {
    console.warn('provider.submitTx failed, falling back to lucid', err);
  }

  if (!lucidInstance) throw new Error('No lucid instance available to submit transaction');
  // use lucid's submitTx
  try {
    return await (lucidInstance as any).submitTx(signedTxHex);
  } catch (err) {
    console.error('lucid submitTx error', err);
    throw err;
  }
}

export default {
  detectWallets,
  enableWallet,
  getAddressFromProvider,
  submitSignedTx,
};
/*
 * wallet.ts
 * CIP-30 wallet detection + helper functions for Nami / Lace / Eternl etc.
 * Designed for browser-side usage in the Next.js frontend.
 */

// @ts-ignore - this file references Lucid types if present; shim types exist in /types but the real dependency is runtime-only
/// <reference path="../types/declarations.d.ts" />
// Using a lightweight `Lucid` type alias here so the file compiles cleanly in-editor
// (the real Lucid runtime is used at runtime when packages are installed).
type Lucid = any;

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
