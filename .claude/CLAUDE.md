# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a managed ERC-20 stablecoin smart contract implementation using:
- Solidity 0.8.25
- OpenZeppelin upgradeable contracts with proxy pattern
- Hardhat for development, testing, and deployment
- Multi-network deployment support (30+ EVM chains)
- Gnosis Safe integration for multi-sig operations

## Key Commands

### Development & Testing

```bash
# Install dependencies
npm install

# Compile contracts
npx hardhat compile

# Run tests
npx hardhat test

# Run specific test file
npx hardhat test test/TokenV2.test.ts

# Generate test coverage
npx hardhat coverage

# Generate gas report (requires REPORT_GAS=true in .env)
npx hardhat test

# Clean project
npm run reset
npm run hardReset  # Complete reset including node_modules
```

### Deployment & Management

```bash
# Deploy new token with proxy
npx hardhat deployToken --token <token_name> --network <network>
npx hardhat deployToken --token <token_name> --default-managers --network <network>

# Mint tokens (automatically handles minter allowance)
npx hardhat mint --proxy <proxy_address> --to <recipient> --amount <amount> --network <network>

# Add/remove minters
npx hardhat addMinter --proxy <proxy> --minter <address> --allowed-amount <amount> --network <network>
npx hardhat removeMinter --proxy <proxy> --minter <address> --network <network>

# Upgrade proxy to new implementation
npx hardhat upgradeProxy --proxy <proxy> --upgrade-to TokenV2_1 --network <network>
npx hardhat upgradeWorkflow --proxy <proxy> --upgrade-to TokenV2_1 --verify --network <network>

# Get proxy information
npx hardhat getProxyInformation <proxy_address> --network <network>

# Update proxy roles
npx hardhat updateProxyInformation --proxy <proxy> --default-managers --network <network>
```

### Configuration Management

```bash
# Azure Blob Storage configuration sync
npm run pullRolesFile  # Pull roles config from Azure
npm run pushRolesFile  # Push roles config to Azure
npm run diffRolesFile  # Compare local with remote
```

## Architecture

### Smart Contract Structure

**Core Contracts:**
- `TokenV2.sol` - Base implementation with ERC-20, pausable, blacklist, and minting features
- `TokenV2_1.sol` - Enhanced version with additional functionality
- `TokenV2_2.sol` - Latest version with further improvements
- `TokenProxy.sol` - OpenZeppelin proxy for upgradeable pattern

**Contract Inheritance:**
```
TokenV2
├── OwnableUpgradeable (OpenZeppelin)
├── ERC20PausableUpgradeable (Modified OpenZeppelin)
└── Blacklistable (Custom)
```

**Key Features:**
- **Upgradeable:** Uses OpenZeppelin TransparentUpgradeableProxy pattern
- **Role-based access:** Owner, Master Minter, Minter, Pauser, Blacklister
- **Pausable:** Contract can be paused/unpaused by pauser role
- **Blacklist:** Addresses can be blacklisted by blacklister role
- **Minter allowances:** Master minter manages minter addresses and their mint allowances
- **Burnable:** Minters can burn their own tokens

### Directory Structure

```
contracts/
├── TokenV2.sol, TokenV2_1.sol, TokenV2_2.sol  # Main implementations
├── TokenProxy.sol                             # Proxy contract
├── custom_imports/                            # Custom contract extensions
│   └── Blacklistable.sol                      # Blacklist functionality
├── modified_oz_imports/                       # Modified OpenZeppelin contracts
│   ├── ERC20Upgradeable.sol
│   └── ERC20PausableUpgradeable.sol
├── interface/                                 # Contract interfaces
├── util/                                      # Utility contracts
└── v2/                                        # Version-specific contracts

tasks/
├── deployToken.ts              # Deploy new token with proxy
├── mint.ts                     # Mint tokens with allowance handling
├── addMinter.ts                # Add new minter
├── removeMinter.ts             # Remove existing minter
├── upgradeProxy.ts             # Upgrade proxy implementation
├── upgradeWorkflow.ts          # Complete upgrade workflow
├── getProxyInformation.ts      # Query proxy state
├── updateProxyInformation.ts   # Update proxy roles
└── proposeSafe.ts              # Gnosis Safe transaction proposals

helpers/
├── deployer.ts           # Deployment logic
├── safe.ts              # Gnosis Safe integration
├── taskUtils.ts         # Common task utilities
├── utils.ts             # General utilities
├── contractsHelper.ts   # Contract interaction helpers
├── keyVault.ts          # Azure Key Vault integration
└── verifier.ts          # Contract verification on explorers

test/
├── TokenV2.test.ts         # Base token tests
├── TokenV2_1.test.ts       # Enhanced version tests
└── TokenUpgrade.test.ts    # Upgrade mechanism tests
```

## Important Development Practices

### Role Configuration

The project uses `.private/stablecoinsRolesConfiguration.json` for managing role addresses across networks. This file:
- Is gitignored for security
- Syncs with Azure Blob Storage
- Contains minter, admin, pauser, blacklister addresses per network
- Use `--default-managers` flag to automatically load roles from this config

### Safe Integration

When deploying/upgrading with Gnosis Safe:
- Use `--is-safe` flag to indicate Safe-managed addresses
- Use `--wait-for-confirmations` to wait for transaction confirmations
- Tasks automatically propose transactions to Safe instead of direct execution
- Safe transactions require multi-sig approval before execution

### Network Configuration

Networks are configured in `hardhat.config.ts`. RPC endpoints are resolved from:
1. Environment variables: `<NETWORK>_RPC_ENDPOINT` (e.g., `MAINNET_RPC_ENDPOINT`)
2. Fallback to `defaultRpcUrls.json`

Supported networks include: mainnet, polygon, bsc, avalanche, arbitrumOne, moonbeam, base, optimisticEthereum, gnosis, celo, xdc, linea, sonic, unichain, and their testnets.

### Environment Variables

Required in `.env`:
- `PRIVATE_KEY` - Deployer private key
- `<NETWORK>_RPC_ENDPOINT` - Network RPC URLs (optional, uses defaults if not set)
- Block explorer API keys for verification:
  - `ETHERSCAN_API_KEY`
  - `POLYGONSCAN_API_KEY`
  - `BSCSCAN_API_KEY`
  - `MOONSCAN_API_KEY`
  - `ARBISCAN_API_KEY`
  - `SNOWTRACE_API_KEY`
  - `GNOSISSCAN_API_KEY`
  - `BASESCAN_API_KEY`
  - `OPTIMISM_API_KEY`
  - `CELOSCAN_API_KEY`
  - `XDCSCAN_API_KEY`
  - `LINEASCAN_API_KEY`
  - `SONICSCAN_API_KEY`
  - `UNISCAN_API_KEY`

### Token Configuration

Tokens are configured in `helpers/utils.ts` in the `tokens` object. Each token requires:
- `name`: Full token name
- `symbol`: Token symbol
- `currency`: Currency code
- `decimals`: Token decimals (usually 6 or 18)

### Upgrade Process

When upgrading contracts:
1. Create new contract version (e.g., `TokenV2_2.sol`)
2. Ensure it maintains storage layout compatibility with previous version
3. Use `upgradeWorkflow` task which handles:
   - Deploying new implementation
   - Upgrading proxy
   - Updating roles if needed
   - Optional contract verification
4. Test thoroughly on testnet before mainnet upgrade

### Contract Verification

After deployment, verify contracts on block explorers:
- Use `--verify` flag during deployment
- Or run: `npx hardhat verifyProxy --proxy <address> --network <network>`
- Requires appropriate explorer API key in `.env`

## Testing Practices

- All contract modifications require corresponding test updates
- Tests use Hardhat Network helpers for time manipulation and account management
- Coverage should remain high for critical token functionality
- Test files mirror contract names: `TokenV2.test.ts`, `TokenV2_1.test.ts`

## Common Workflows

### Deploy New Token on New Network
```bash
# 1. Add network config to hardhat.config.ts
# 2. Add RPC endpoint to .env or defaultRpcUrls.json
# 3. Add explorer API key to .env
# 4. Deploy with default managers from config
npx hardhat deployToken --token BRZ --default-managers --verify --network <network>
```

### Mint Tokens via Safe
```bash
# Automatically checks and increases minter allowance if needed
npx hardhat mint \
  --proxy 0x123... \
  --to 0x456... \
  --amount 1000000 \
  --default-managers \
  --wait-for-confirmations \
  --network moonbeam
```

### Upgrade Contract
```bash
# Complete workflow with role updates
npx hardhat upgradeWorkflow \
  --proxy 0x123... \
  --upgrade-to TokenV2_2 \
  --default-managers \
  --verify \
  --wait-for-confirmations \
  --network moonbeam
```

## Key Implementation Details

### Modified OpenZeppelin Contracts

The project uses modified versions of OpenZeppelin's upgradeable contracts in `contracts/modified_oz_imports/`. These modifications are necessary for custom behavior. When updating dependencies, carefully review if these modifications need to be reapplied.

### Blacklist Mechanism

The `Blacklistable` contract provides:
- `notBlacklisted` modifier used on transfer, transferFrom, mint, burn, approve
- Only blacklister role can add/remove addresses
- Owner can update blacklister address

### Minter Allowance System

- Master minter can add/remove minters and set their allowances
- Each minter has a decreasing allowance that reduces with each mint
- Minters cannot mint more than their current allowance
- Master minter can increase allowance at any time
- The `mint` task automatically handles allowance increases when needed

### Pausability

- Pauser role can pause/unpause contract
- When paused: all transfers, mints, and approvals are blocked
- Burns and administrative functions still work when paused
- Owner can update pauser address
