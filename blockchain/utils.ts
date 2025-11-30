/*
 * utils.ts — small Cardano address & ADA helpers
 * FINAL NOTES: These helpers are pure functions; no env config required. They are intended for
 * use in browser & server code. Keep conversions precise when using BigInt for lovelace.
 */

import bech32 from "bech32";

export function isBech32Address(address: string): boolean {
  if (!address || typeof address !== "string") return false;
  try {
    const decoded = bech32.decode(address);
    return !!decoded && !!decoded.prefix;
  } catch (err) {
    return false;
  }
}

// Alias to match requested API name
export const isBech32 = isBech32Address;

export function adaToLovelace(ada: number | string): bigint {
  const num = typeof ada === "string" ? Number(ada) : ada;
  // multiply by 1e6
  return BigInt(Math.round(num * 1_000_000));
}

export function lovelaceToAda(lovelace: number | bigint | string): string {
  const n = typeof lovelace === "bigint" ? Number(lovelace) : Number(lovelace);
  return (n / 1_000_000).toFixed(6).replace(/\.0+$/, "");
}

export function shortAddress(address: string, front = 8, back = 6): string {
  if (!address) return "";
  if (address.length <= front + back + 3) return address;
  return `${address.slice(0, front)}...${address.slice(address.length - back)}`;
}

export const formatAda = (lovelace: number | bigint | string) => `${lovelaceToAda(lovelace)} ADA`;

export default {
  isBech32Address,
  adaToLovelace,
  lovelaceToAda,
  shortAddress,
  formatAda,
};
