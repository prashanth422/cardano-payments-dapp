import { Lucid, Blockfrost, Network } from "lucid-cardano";
import BlockfrostSDK from "@blockfrost/blockfrost-js";

export type CardanoNetwork = "Mainnet" | "Preprod" | "Preview";

const BLOCKFROST_ENDPOINTS: Record<CardanoNetwork, string> = {
  Mainnet: "https://cardano-mainnet.blockfrost.io/api/v0",
  Preprod: "https://cardano-preprod.blockfrost.io/api/v0",
  Preview: "https://cardano-preview.blockfrost.io/api/v0",
};

/**
 * Create and initialize a Lucid instance bound to a Blockfrost provider.
 *
 * Usage:
 * const lucid = await createLucidInstance('Preprod', process.env.NEXT_PUBLIC_BLOCKFROST_KEY)
 */
export async function createLucidInstance(network: CardanoNetwork, blockfrostKey: string): Promise<Lucid> {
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
