// @ts-ignore - runtime dependency (will be installed in a real environment)
// @ts-ignore runtime-only import - ensure lucid-cardano is installed in real env
import { Lucid, Blockfrost } from "lucid-cardano";
// @ts-ignore - runtime dependency (will be installed in a real environment)
import BlockfrostSDK from "@blockfrost/blockfrost-js";

export type CardanoNetwork = "Mainnet" | "Preprod" | "Preview";

const BLOCKFROST_URLS: Record<CardanoNetwork, string> = {
  Mainnet: "https://cardano-mainnet.blockfrost.io/api/v0",
  Preprod: "https://cardano-preprod.blockfrost.io/api/v0",
  Preview: "https://cardano-preview.blockfrost.io/api/v0",
};

/*
 * lucidClient.ts
 *
 * FINAL NOTES:
 * - Required env variables (set in frontend .env.local or through hosting):
 *   NEXT_PUBLIC_BLOCKFROST_KEY (read-only key for client) - recommended to use server proxy for production
 *   NEXT_PUBLIC_NETWORK = 'Preprod' | 'Preview' | 'Mainnet'
 * - Check lucid-cardano version compatibility. This file assumes Lucid v0.x style APIs.
 *
 * This module provides createLucid(provider?) which returns an initialized Lucid instance using Blockfrost
 * and an optional provider attachment (CIP-30 provider object). Also exports networkToLucidNetwork helper.
 */
export function networkToLucidNetwork(n: string): CardanoNetwork {
  if (n === "Mainnet") return "Mainnet";
  if (n === "Preview") return "Preview";
  return "Preprod"; // default
}

/**
 * Initialize Lucid with Blockfrost provider. If a CIP-30 provider is passed, this function will
 * attempt to select the wallet in Lucid so lucid.wallet & builder helpers work.
 *
 * Usage (frontend):
 *   const lucid = await createLucid(window.cardano.nami || window.cardano.lace)
 *
 * NOTE: for security, prefer using a server-side Blockfrost proxy and keep private keys off the client.
 */
export async function createLucid(provider?: any): Promise<any> {
  // these environment variables should be available in the frontend as NEXT_PUBLIC_*
  const key = (process && (process.env as any)?.NEXT_PUBLIC_BLOCKFROST_KEY) || "";
  const rawNetwork = (process && (process.env as any)?.NEXT_PUBLIC_NETWORK) || "Preprod";
  const network = networkToLucidNetwork(rawNetwork);

  if (!key) {
    // Do not throw here — allow consumer to decide how to handle missing keys. But warn prominently.
    console.warn("WARNING createLucid: NEXT_PUBLIC_BLOCKFROST_KEY is not set. Lucid initialization will fail to query chain.");
  }

  const baseUrl = BLOCKFROST_URLS[network];
  // @ts-ignore - Blockfrost constructor expected by Lucid
  const blockfrostProvider = new Blockfrost({ projectId: key, baseUrl });

  // Create Lucid instance bound to Blockfrost
  // The string used for Lucid.new depends slightly on Lucid release; many use 'Preprod' or 'Preview' etc.
  const lucid = await (Lucid as any).new(blockfrostProvider as any, network);

  // If a provider (CIP-30) is passed, ask Lucid to select it so lucid.wallet is populated
  if (provider) {
    try {
      if (typeof (lucid as any).selectWallet === "function") {
        (lucid as any).selectWallet(provider);
      } else if (typeof (lucid as any).wallet === "undefined" && typeof (lucid as any).attach === "function") {
        // older Lucid versions support attach
        (lucid as any).attach({ api: provider });
      }
    } catch (err) {
      console.warn("createLucid: selecting wallet provider failed", err);
    }
  }

  return lucid;
}
  if (!blockfrostKey) throw new Error("Blockfrost API key is required to initialize Lucid");

  const baseUrl = BLOCKFROST_ENDPOINTS[network];
  if (!baseUrl) throw new Error(`Unsupported network: ${network}`);

  // Blockfrost SDK instance (used by Lucid's Blockfrost provider)
  const blockfrostClient = new BlockfrostSDK({ projectId: blockfrostKey, baseUrl });

  // Create Lucid with the Blockfrost provider
  const provider = new Blockfrost({ projectId: blockfrostKey, baseUrl });
  const lucid = await Lucid.new(provider as any, network === "Mainnet" ? "Mainnet" : "Preprod");

  // ensure Lucid can talk to the chain
  // Note: This function intentionally does minimal side effects; consumers should perform additional checks.
  return lucid;
}
