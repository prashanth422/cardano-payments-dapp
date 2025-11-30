import { createLucid } from "../../blockchain/lucidClient";
import { enableWallet, getAddressFromProvider, Cip30Provider } from "../../blockchain/wallet";

declare const process: any;

export async function attachWalletToLucid(walletName: string): Promise<{ lucid: any; walletApi: Cip30Provider } | null> {
  const key = (process && process.env && process.env.NEXT_PUBLIC_BLOCKFROST_KEY) || "";
  const network = ((process && process.env && process.env.NEXT_PUBLIC_NETWORK) || "Preprod") as any;
  const lucid = await createLucid();

  // enable wallet (CIP-30)
  const api = await enableWallet(walletName);
  if (!api) return null;

  // Attach wallet to Lucid (works with Lace/Nami when lucid supports attachWallet)
  // We try an attachWallet pattern but keep a fallback — not all Lucid versions implement this convenience.
  try {
    if (typeof (lucid as any).selectWallet === "function") {
      (lucid as any).selectWallet((window as any).cardano[walletName]);
    } else if (typeof (lucid as any).wallet === "undefined" && typeof (lucid as any).attach === "function") {
      (lucid as any).attach({ api });
    }
  } catch (err) {
    console.warn("attachWalletToLucid: attach failed (non-fatal)", err);
  }

  return { lucid, walletApi: api };
}

/**
 * Build, sign and submit a simple ADA payment using Lucid + CIP-30 wallet.
 * Returns the transaction hash on success.
 */
export async function sendAda({ lucid, walletApi, toAddress, lovelace }: { lucid: any; walletApi: Cip30Provider; toAddress: string; lovelace: string | number }) {
  // lucid helpers build a tx; this uses a runtime Lucid instance
  if (!lucid) throw new Error("Lucid instance required");
  if (!walletApi) throw new Error("Wallet API required");

  // Attach wallet if possible
  try {
    if ((lucid as any).selectWallet && (window as any).cardano) {
      // Not all Lucid versions provide selectWallet; this will be best-effort.
      const wallets = Object.keys((window as any).cardano);
      if (wallets.length > 0) (lucid as any).selectWallet((window as any).cardano[wallets[0]]);
    }
  } catch (err) {
    // proceed nonetheless
  }

  // Build tx via lucid
  const lov = typeof lovelace === "string" ? Number(lovelace) : lovelace;
  const amount = BigInt(Math.round(Number(lov) * 1_000_000));

  // Because runtime Lucid has different APIs across versions, we try a common flow
  // 1) set wallet
  if ((lucid as any).wallet == null && walletApi) {
    try { (lucid as any).wallet = walletApi; } catch (e) {}
  }

  // 2) estimate, build, sign and submit
  // This is a simplified flow that should work with Lucid's TxBuilder pattern.
  const txBuilder = (lucid as any).newTxBuilder ? (lucid as any).newTxBuilder() : null;

  if (txBuilder) {
    // new-style TxBuilder
    try {
      const tx = await (lucid as any)
        .newTx()
        .payToAddress(toAddress, { lovelace: amount.toString() })
        .complete();

      const signed = await (lucid as any).signTx(tx);
      const txHash = await (lucid as any).submitTx(signed);
      return txHash;
    } catch (err) {
      // fallback - older APIs
    }
  }

  // fallback older: buildTx -> sign -> submit
  try {
    const unsigned = await (lucid as any).newTx().payToAddress(toAddress, { lovelace: amount.toString() }).build();
    const signed = await (walletApi.signTx as any)(unsigned);
    const txHash = await (lucid as any).submitTx(signed);
    return txHash;
  } catch (err) {
    throw new Error(`sendAda failed: ${String(err)}`);
  }
}
