# Contract Communication Overview

This document summarizes how TokenProxy, the implementation contracts, and
minter roles communicate in this repository.

## High-level architecture

```mermaid
flowchart LR
  User[User / Integrator] -->|ERC20 calls| Proxy[TokenProxy<br/>EIP-1967 transparent proxy]
  Proxy -->|delegatecall| Impl[Token Implementation<br/>Token / TokenV2 / TokenV2_1 / TokenV2_2]
  Impl -->|reads/writes state| Storage[(Proxy storage)]
  Admin[Proxy Admin] -->|upgradeTo / changeAdmin| Proxy
  MasterMinter[Master Minter] -->|configureMinter / addMinter| Impl
  Minter[Minter] -->|mint, burn if enabled| Impl
  Owner[Owner] -->|updateMasterMinter / updatePauser / updateBlacklister| Impl
```

## Interaction notes

- All external calls go to `TokenProxy`, which forwards non-admin calls to the
  current implementation via `delegatecall` (transparent proxy pattern).
- Storage lives in the proxy, so upgrades swap logic while keeping balances and
  role assignments intact.
- Minter governance is implemented in the logic contract: `masterMinter`
  configures minters and their allowances (`configureMinter` or `addMinter`,
  depending on the version).
- Minters invoke `mint`, which is bounded by the `minterAllowed` mapping in the
  implementation.
- Proxy admins do not use the token interface; they only manage upgrades.
