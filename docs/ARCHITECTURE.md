# NeuraNodePay — Architecture Overview

This repository is designed as a simple but production-ready foundation for a Cardano-first dApp.

Top-level layout
- /frontend — Next.js 14 (App Router) TypeScript frontend
  - app — pages/layouts
  - components — UI components, wallet helpers
  - styles — global CSS theme and modules
  - lib — small runtime helpers and wrappers
- /backend — Express.js + TypeScript API server
  - src/routes — REST endpoints
  - src/controllers — request handling
  - src/services — integrations (Blockfrost)
- /blockchain — Shared Cardano utilities and Lucid initialization
  - lucidClient.ts — createLucidInstance(factory) for Network selection
  - wallet.ts — CIP-30 wallet helpers for Lace / Nami / Eternl
  - utils.ts — address checks, conversions, formatters

Environment
- Frontend: .env.local.example
- Backend: .env.example

Security
- Backend includes helmet, cors and rate-limiting middleware ready to be extended.

Notes
- This scaffold points to real Cardano providers: Lucid + Blockfrost.
- The next steps would include UI wiring for transactions, server-side authentication, and thorough tests.
