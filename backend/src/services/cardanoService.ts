import Blockfrost from "@blockfrost/blockfrost-js";

const BF_KEY = process.env.BLOCKFROST_KEY || "";
const NETWORK = process.env.NETWORK || "Preprod";

if (!BF_KEY) {
  console.warn("WARNING: BLOCKFROST_KEY not set. Backend cardanoService will not be able to query the chain.");
}

const baseUrls: Record<string, string> = {
  Mainnet: "https://cardano-mainnet.blockfrost.io/api/v0",
  Preprod: "https://cardano-preprod.blockfrost.io/api/v0",
  Preview: "https://cardano-preview.blockfrost.io/api/v0",
};

const client = new Blockfrost({ projectId: BF_KEY, baseUrl: baseUrls[NETWORK] });

export async function health(): Promise<boolean> {
  if (!BF_KEY) return false;
  try {
    const res = await client.health.z();
    // Many Blockfrost endpoints may return low-level data; we treat reachable as healthy
    return !!res && typeof res === "object";
  } catch (err) {
    console.error("Blockfrost health error", err);
    return false;
  }
}

export async function getAccountInfo(address: string) {
  if (!BF_KEY) throw new Error("Blockfrost key not configured");
  try {
    const info = await client.accounts.addresses(address).summary();
    return info;
  } catch (err: any) {
    // fallback - many Blockfrost SDKs have differing shapes so return a helpful error
    console.error("Blockfrost account lookup error", err?.message ?? err);
    throw err;
  }
}

export async function submitSignedTx(signedHex: string): Promise<string> {
  if (!BF_KEY) throw new Error("Blockfrost key not configured");
  try {
    // blockfrost tx submit endpoint expects raw bytes; send Buffer from hex
    const url = `${baseUrls[NETWORK]}/tx/submit`;
    const buf = Buffer.from(signedHex, "hex");
    const res = await client.request({ method: "POST", url, data: buf, headers: { "Content-Type": "application/cbor" } });
    // client.request may return {data: 'txHash'} or similar — normalize
    if (res && typeof res === 'string') return res;
    if (res && res.data) return res.data;
    return String(res);
  } catch (err: any) {
    console.error("Blockfrost tx submit error", err?.message ?? err);
    throw err;
  }
}
