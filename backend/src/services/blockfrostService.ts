/**
 * blockfrostService.ts
 * Server-side Blockfrost proxy service.
 *
 * FINAL NOTES:
 * - This file runs in the backend and requires BLOCKFROST_KEY environment variable (see backend/.env.example)
 * - Use only server-side - never expose BLOCKFROST_KEY to the client. Frontend should call backend proxy routes.
 */

/**
 * blockfrostService.ts
 *
 * Node runtime service using fetch to interact with Blockfrost API.
 * This service is server-side only and must never expose BLOCKFROST_KEY to clients.
 * Keep keys in backend environment (backend/.env) and use frontend → backend proxy.
 */

import { normalizeNetwork } from '../utils/network';

const BF_KEY = process.env.BLOCKFROST_KEY || '';
const NETWORK = normalizeNetwork(process.env.NETWORK);

const BASE_URLS: Record<string,string> = {
  Mainnet: 'https://cardano-mainnet.blockfrost.io/api/v0',
  Preprod: 'https://cardano-preprod.blockfrost.io/api/v0',
  Preview: 'https://cardano-preview.blockfrost.io/api/v0',
};

function baseUrlFor(network: string): string {
  return BASE_URLS[network] || BASE_URLS.Preprod;
}

function buildHeaders() {
  if (!BF_KEY) throw new Error('BLOCKFROST_KEY not configured in server environment');
  return {
    project_id: BF_KEY,
    'Content-Type': 'application/json',
  } as Record<string,string>;
}

async function handleResponse(res: Response) {
  const text = await res.text();
  let body: any = null;
  try { body = text ? JSON.parse(text) : null; } catch (e) { body = text; }
  if (!res.ok) {
    throw new Error(`Blockfrost error (${res.status}): ${JSON.stringify(body)}`);
  }
  return body;
}

import { enforceRateLimit } from './blockfrostLimiter';

/**
 * fetchUtxos
 * Returns the UTXOs for an address.
 */
export async function fetchUtxos(address: string) {
  if (!address) throw new Error('address required');
  await enforceRateLimit();
  const base = baseUrlFor(NETWORK);
  const url = `${base}/addresses/${encodeURIComponent(address)}/utxos`;
  const res = await fetch(url, { headers: buildHeaders() });
  return await handleResponse(res);
}

/**
 * fetchTxs
 * Returns list of tx hashes for an address (limited by count)
 */
export async function fetchTxs(address: string, limit = 20) {
  if (!address) throw new Error('address required');
  await enforceRateLimit();
  const base = baseUrlFor(NETWORK);
  const url = `${base}/addresses/${encodeURIComponent(address)}/transactions?order=desc&count=${limit}`;
  const res = await fetch(url, { headers: buildHeaders() });
  return await handleResponse(res);
}

/**
 * fetchTx
 * Fetches transaction details for a tx hash
 */
export async function fetchTx(hash: string) {
  if (!hash) throw new Error('tx hash required');
  await enforceRateLimit();
  const base = baseUrlFor(NETWORK);
  const url = `${base}/txs/${encodeURIComponent(hash)}`;
  const res = await fetch(url, { headers: buildHeaders() });
  return await handleResponse(res);
}

/**
 * fetchTxUtxos
 * Fetch inputs/outputs (utxos) for a tx
 */
export async function fetchTxUtxos(hash: string) {
  if (!hash) throw new Error('tx hash required');
  await enforceRateLimit();
  const base = baseUrlFor(NETWORK);
  const url = `${base}/txs/${encodeURIComponent(hash)}/utxos`;
  const res = await fetch(url, { headers: buildHeaders() });
  return await handleResponse(res);
}

/**
 * fetchAddressInfo
 * Return address details (balance summary etc.)
 */
export async function fetchAddressInfo(address: string) {
  if (!address) throw new Error('address required');
  await enforceRateLimit();
  const base = baseUrlFor(NETWORK);
  const url = `${base}/addresses/${encodeURIComponent(address)}`;
  const res = await fetch(url, { headers: buildHeaders() });
  return await handleResponse(res);
}

/**
 * getHealth
 * Check Blockfrost health endpoint
 */
export async function getHealth() {
  // NOTE: Disabled live Blockfrost health check to avoid excessive calls on boot
  // Blockfrost rate limits can cause early 429s in development/dev machines.
  // We return a static local response and avoid making a real network call here.
  return { status: 'ok-local', note: 'Blockfrost health check disabled locally' } as const;
}

/**
 * submitTxRaw
 * Submit a signed transaction hex (CBOR hex string) to Blockfrost
 */
export async function submitTxRaw(signedHex: string) {
  if (!signedHex) throw new Error('signed tx hex required');
  await enforceRateLimit();
  const base = baseUrlFor(NETWORK);
  const url = `${base}/tx/submit`;
  // Blockfrost accepts raw cbor hex in the body
  const res = await fetch(url, { method: 'POST', headers: { ...buildHeaders(), 'Content-Type': 'application/cbor' }, body: signedHex });
  return await handleResponse(res);
}

export default {
  fetchUtxos,
  fetchTxs,
  fetchTx,
  fetchTxUtxos,
  fetchAddressInfo,
  getHealth,
  submitTxRaw,
};
