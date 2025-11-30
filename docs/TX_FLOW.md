# Transaction Flow (connect → build → sign → submit)

This guide describes the frontend, runtime flow used by NeuraNodePay to send ADA with a CIP-30 wallet and Lucid.

1) User connects a CIP-30 wallet (Nami, Lace, Eternl). The frontend calls `enableWallet` which returns the wallet API.
2) The frontend initializes a Lucid instance via `createLucidInstance` (Blockfrost provider) and attaches the wallet API.
3) A tx is built using the Lucid API (payToAddress + amount). Implementation attempts both newTx()/complete() and older build/sign flows for compatibility.
4) The tx is signed via the CIP-30 wallet's `signTx` function (exposed by Lucid attach or directly by wallet API).
5) The signed tx hex is submitted to the network via `lucid.submitTx()` (uses Blockfrost provider).

Files to check:
- frontend/lib/walletHelpers.ts — attachWalletToLucid() and sendAda()
- frontend/components/SendAdaForm.tsx — demo form for sending ADA
- frontend/components/WalletConnector.tsx — wallet discovery and connect
- blockchain/wallet.ts — wallet helper utility for CIP-30
- blockchain/lucidClient.ts — Lucid initialization

Notes:
- This scaffold uses best-effort patterns to support multiple Lucid versions and wallets; adapt to the Lucid release you install.
- Real wallet signatures will only succeed when you run the app in the browser with a CIP-30 wallet extension and a configured Blockfrost key.
