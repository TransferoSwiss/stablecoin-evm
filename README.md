# Transfero Stablecoin (Managed ERC-20)

Transfero's managed ERC-20 implementation powers our stablecoin deployments across EVM-compatible networks. The contracts are written in Solidity, rely on OpenZeppelin's upgradeable proxy pattern, and ship with governance tooling for multi-tenant operations.

<!-- omit in toc -->
## Table of Contents

- [Setup](#setup)
  - [Development Environment](#development-environment)
  - [Project Bootstrap](#project-bootstrap)
- [Development](#development)
  - [Contract Artifacts and Types](#contract-artifacts-and-types)
  - [Testing and Coverage](#testing-and-coverage)
  - [Formatting and Static Checks](#formatting-and-static-checks)
- [Deployment](#deployment)
- [Contracts](#contracts)
- [Feature Highlights](#feature-highlights)
- [Operational Tooling](#operational-tooling)
- [Additional Documentation](#additional-documentation)
- [Security](#security)
- [Contributing](#contributing)
- [License](#license)

## Setup

### Development Environment

- Node.js 20.9.0 or newer (`nvm use` recommended)
- npm 10.x (bundled with Node)
- Optional: Yarn 1.22.x if you prefer `yarn` workflows
- Optional: Foundry (`forge`/`cast`) for simulation and verification flows

Install global tooling as needed:

```bash
npm install -g npm@latest
```

### Project Bootstrap

```bash
git clone https://github.com/transfero/stablecoin-evm.git
cd stablecoin-evm
npm install
cp .env.example .env
```

Populate `.env` with real keys before running Hardhat tasks. The file is gitignored and should never be committed. Compile once to generate ABI exports and TypeChain bindings:

```bash
npx hardhat compile
```

Refer to [`TOKEN_EVOLUTION.md`](TOKEN_EVOLUTION.md) for a guided walkthrough of each contract release.

## Development

### Contract Artifacts and Types

- `npx hardhat compile` builds Solidity artefacts and maintains ABI bundles under `abi/`.
- TypeChain typings are emitted to `src/types/`; import them for strongly typed integrations.

### Testing and Coverage

```bash
npx hardhat test                 # Unit and integration tests
npx hardhat coverage             # Solidity coverage reports
REPORT_GAS=true npx hardhat test # Gas benchmarking
```

Generated artefacts (`coverage/`, `gas-report.txt`, `artifacts/`, `cache/`) remain untracked.

### Formatting and Static Checks

We do not enforce a repository-wide formatter yet. Use your editor's TypeScript and Solidity tooling, and ensure `npm run hardReset` succeeds before opening a PR to validate a clean install/build/compile cycle.

## Deployment

Hardhat tasks orchestrate deployments and post-deployment operations:

- `npx hardhat deployToken --token <name> --network <network>`  
  Deploys a proxy + implementation pair. Pass `--implementation TokenV2_2` for the latest release, or `--tag <alias>` to reuse role presets.
- `npx hardhat mint --proxy <address> --to <address> --amount <amount> --network <network>`  
  Mints while enforcing master-minter allowances and optionally refreshing them via `--default-managers`.
- `npx hardhat upgradeWorkflow --proxy <address> --upgrade-to TokenV2_2 --network <network>`  
  Executes the full upgrade lifecycle, including Safe proposals when the proxy owner is a multisig.

Explore additional operations (`addMinter`, `removeMinter`, `updateProxyInformation`, `verifyProxy`, `proposeSafe`, etc.) via `npx hardhat --help`.

## Contracts

The repository follows the same proxy pattern used by major stablecoins:

- `contracts/TokenProxy.sol` implements the EIP-1967 transparent proxy admin flow.
- Implementation contracts (`TokenV2.sol`, `TokenV2_1.sol`, `TokenV2_2.sol`) inherit OpenZeppelin upgradeable modules and preserve storage compatibility across versions.
- Shared libraries under `contracts/v2/` introduce EIP-2612 and EIP-3009 support for gasless approvals and transfers.

## Feature Highlights

- **Role separation**: owner, master minter, pauser, and blacklister roles with dedicated update flows.
- **Pausable**: emergency controls that halt transfers, minting, and burning.
- **Blacklist**: deny-listed accounts cannot send or receive tokens.
- **Mint governance**: master minter assigns allowances; Safe integrations ensure multi-signature oversight.
- **Upgradeable**: admin-controlled proxy upgrades, with initializer guards to prevent repeat execution.
- **Metadata management**: update token name, symbol, and currency identifiers post-deployment.

## Operational Tooling

The npm scripts `pullRolesFile`, `pushRolesFile`, and `diffRolesFile` depend on Transfero's internal `blob` CLI and private storage. External contributors should rely on the published Hardhat tasks instead; the scripts remain inert without internal credentials.

## Additional Documentation

- [`docs/TokenV2.md`](docs/TokenV2.md): overview of the base implementation
- [`docs/TokenV2_1.md`](docs/TokenV2_1.md) and [`docs/TokenV2_2.md`](docs/TokenV2_2.md): upgrade details
- [`docs/TokenProxy.md`](docs/TokenProxy.md): proxy control and upgrade strategy
- [`docs/ContractCommunication.md`](docs/ContractCommunication.md): proxy/implementation/minter communication diagram
- [`docs/MaliciousContract.md`](docs/MaliciousContract.md): adversarial considerations
- [`CHANGELOG.md`](CHANGELOG.md): release notes for each on-chain deployment
- [`TOKEN_EVOLUTION.md`](TOKEN_EVOLUTION.md): consolidated release history and migration guide

## Security

Report vulnerabilities privately to `security@transfero.com` with reproduction steps and impact analysis. Do **not** open public GitHub issues for security concerns. We acknowledge reports within five business days. See [SECURITY.md](SECURITY.md) for the current support matrix.

## Contributing

Review [CONTRIBUTING.md](CONTRIBUTING.md) for workflow expectations, testing requirements, and PR etiquette.

## License

Licensed under the [Apache License 2.0](LICENSE). Source files include SPDX headers to ease reuse and compliance.
