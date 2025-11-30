/**
 * network.ts
 * Small helper to normalize NETWORK env var -> known network types.
 */

export type NetworkName = 'Mainnet'|'Preprod'|'Preview';

export function normalizeNetwork(n?: string): NetworkName {
  if (!n) return 'Preprod';
  const s = n.trim().toLowerCase();
  if (s === 'mainnet') return 'Mainnet';
  if (s === 'preview') return 'Preview';
  return 'Preprod';
}

export default { normalizeNetwork };
