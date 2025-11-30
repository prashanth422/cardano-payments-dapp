/**
 * blockfrostService.ts
 * Server-side Blockfrost proxy service.
 *
 * FINAL NOTES:
 * - This file runs in the backend and requires BLOCKFROST_KEY environment variable (see backend/.env.example)
 * - Use only server-side - never expose BLOCKFROST_KEY to the client. Frontend should call backend proxy routes.
 */

import axios, { AxiosInstance } from 'axios';

const BF_KEY = process.env.BLOCKFROST_KEY || '';
const NETWORK = (process.env.NETWORK || 'Preprod') as string;

const BASE_URLS: Record<string,string> = {
  Mainnet: 'https://cardano-mainnet.blockfrost.io/api/v0',
  Preprod: 'https://cardano-preprod.blockfrost.io/api/v0',
  Preview: 'https://cardano-preview.blockfrost.io/api/v0',
};

function createClient(): AxiosInstance {
  const baseURL = BASE_URLS[NETWORK] || BASE_URLS.Preprod;
  return axios.create({ baseURL, headers: { project_id: BF_KEY } });
}

const client = createClient();

export async function getUtxos(address: string) {
  if (!BF_KEY) throw new Error('BLOCKFROST_KEY not configured');
  const res = await client.get(`/addresses/${encodeURIComponent(address)}/utxos`);
  return res.data;
}

export async function getHealth() {
  if (!BF_KEY) throw new Error('BLOCKFROST_KEY not configured');
  const res = await client.get('/health');
  return res.data;
}

export async function submitTxRaw(signedHex: string): Promise<string> {
  if (!BF_KEY) throw new Error('BLOCKFROST_KEY not configured');
  const url = `/tx/submit`;
  const buf = Buffer.from(signedHex, 'hex');
  const res = await client.request({ method: 'POST', url, data: buf, headers: { 'Content-Type': 'application/cbor' } });
  if (res && typeof res === 'string') return res;
  if (res && (res as any).data) return (res as any).data;
  return String(res);
}

export async function getTxsForAddress(address: string, limit = 20) {
  if (!BF_KEY) throw new Error('BLOCKFROST_KEY not configured');
  // returns an array of transactions for an address
  const res = await client.get(`/addresses/${encodeURIComponent(address)}/transactions?order=desc&count=${limit}`);
  return res.data;
}

export async function getTx(txHash: string) {
  if (!BF_KEY) throw new Error('BLOCKFROST_KEY not configured');
  const res = await client.get(`/txs/${encodeURIComponent(txHash)}`);
  return res.data;
}

export async function getAddressInfo(address: string) {
  if (!BF_KEY) throw new Error('BLOCKFROST_KEY not configured');
  // return address details
  const res = await client.get(`/addresses/${encodeURIComponent(address)}`);
  return res.data;
}

export async function getTxMetadata(txHash: string) {
  if (!BF_KEY) throw new Error('BLOCKFROST_KEY not configured');
  const res = await client.get(`/txs/${encodeURIComponent(txHash)}/metadata`);
  return res.data;
}

export default {
  getUtxos,
  getTxsForAddress,
  getTx,
  getAddressInfo,
  getTxMetadata,
};
