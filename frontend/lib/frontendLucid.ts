import { createLucidInstance } from "../../blockchain/lucidClient";
import type { CardanoNetwork } from "../../blockchain/lucidClient";

export async function initFrontendLucid(): Promise<any> {
  const key = process.env.NEXT_PUBLIC_BLOCKFROST_KEY || "";
  const network = (process.env.NEXT_PUBLIC_NETWORK || "Preprod") as CardanoNetwork;
  const lucid = await createLucidInstance(network, key);
  return lucid;
}
