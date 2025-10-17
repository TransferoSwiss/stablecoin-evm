# Changelog

All notable changes to this project are documented in this file. Dates reflect the on-chain release window for each implementation. See [`TOKEN_EVOLUTION.md`](TOKEN_EVOLUTION.md) for deeper commentary.

## 2.2.0 — 2025-10-01

- Introduced EIP-2612 `permit` and EIP-3009 authorization flows for gasless transfers.
- Added ERC-1271 signature validation when interacting with smart-contract wallets.
- Consolidated balance and blacklist state to reduce gas consumption.
- Added `initializeV2_2` guard and upgrade wiring for Safe-managed deployments.

## 2.1.0 — 2024-08-15

- Improved revert messages across role and minting operations.
- Renamed minter configuration flows for clarity (`configureMinter` → `addMinter`).
- Relaxed pause semantics to allow minting under operator supervision.
- Hardened role update functions and ensured visibility modifiers follow OpenZeppelin conventions.

## 2.0.0 — 2023-04-10

- Initial managed ERC-20 release with owner/pauser/blacklister/master minter roles.
- Added blacklist enforcement for transfers, approvals, and minting.
- Enabled proxy upgrades via OpenZeppelin's Transparent Proxy (EIP-1967).
- Provided metadata update functions for name, symbol, and currency.
