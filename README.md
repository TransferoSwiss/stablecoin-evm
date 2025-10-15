# Managed ERC-20 

This repository contains the implementation for a managed ERC-20 smart contract with features such as being upgradable via OpenZeppelin Proxy pattern, pausable, having a blacklist, and other features.

The smart contract is written in Solidity and is meant to be deployed on various EVM-compatible blockchains.

## Features 
 
- The contract is an ERC20 token with additional features:
  - It has an owner (with certain permissions)
  - It can be paused/unpaused by the owner or pauser
  - It has a blacklist functionality
  - It has a master minter who can mint tokens and add/remove other minters
  - Upgradeable via OpenZeppelin Proxy pattern

## Pre-requisites 

You need to have the following installed:
 
- [Node.js](https://nodejs.org/) (v16 or higher)
- [npm](https://www.npmjs.com/) (comes with Node.js)

## Installation 

1. Clone the repository:

```bash
git clone https://transferoswiss@dev.azure.com/transferoswiss/Blockchain/_git/stablecoin-v2
cd stablecoin-v2
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the root directory and add your environment variables:

```bash
cp .env.example .env
```

Edit the `.env` file with your specific configuration.

## Available Tasks

This project uses Hardhat tasks for various operations. Below are all available tasks with their parameters:

### 1. Deploy Token

Deploy a new token contract with proxy pattern.

```bash
npx hardhat deployToken --token <token_name> --network <network>
```

**Parameters:**
- `--token` (required): Token to deploy (must be defined in configuration)
- `--minter` (optional): Minter address for the token
- `--admin` (optional): Admin address for the token  
- `--minter-allowed-amount` (optional): Initial mint allowance amount (default: "1000000")
- `--implementation` (optional): Implementation contract to deploy (`TokenV2_1` by default, set to `TokenV2_2` to deploy the latest version)
- `--tag` (optional): Tag of the token for configuration lookup
- `--verify` (flag): Verify contracts on explorers
- `--default-managers` (flag): Use default managers from configuration file (when used, minter and admin params are not needed)
- `--network` (required): The network to deploy to

### 2. Mint Tokens

Mint new tokens to a specified address. Automatically handles minter allowance checks and increases.

```bash
npx hardhat mint --proxy <proxy_address> --to <recipient_address> --amount <amount> --network <network>
```

**Parameters:**
- `--proxy` (required): The address of the proxy contract
- `--to` (required): The address that will receive the tokens
- `--amount` (required): The amount of tokens to mint
- `--tag` (optional): Tag of the token for configuration lookup
- `--wait-for-confirmations` (flag): Wait for Safe confirmations
- `--confirmations` (optional): Number of block confirmations to wait for (default: 5)
- `--default-managers` (flag): Use default managers from configuration file
- `--replace-pending-tx` (flag): Replace pending transaction with the same data

### 3. Add Minter

Add a new minter with specified allowance.

```bash
npx hardhat addMinter --proxy <proxy_address> --minter <minter_address> --allowed-amount <amount> --network <network>
```

**Parameters:**
- `--proxy` (required): The address of the proxy contract
- `--minter` (required): The address of the new minter
- `--allowed-amount` (required): The allowed amount for the minter

### 4. Remove Minter

Remove an existing minter.

```bash
npx hardhat removeMinter --proxy <proxy_address> --minter <minter_address> --network <network>
```

**Parameters:**
- `--proxy` (required): The address of the proxy contract
- `--minter` (required): The address of the minter to remove

### 5. Upgrade Proxy

Upgrade a proxy contract to a new implementation.

```bash
npx hardhat upgradeProxy --proxy <proxy_address> --upgrade-to <contract_name> --network <network>
```

**Parameters:**
- `--proxy` (required): The address of the proxy contract
- `--upgrade-to` (required): Name of the contract to upgrade to
- `--implementation` (optional): Address of the implementation contract
- `--wait-for-confirmations` (flag): Wait for Safe confirmations
- `--confirmations` (optional): Number of block confirmations to wait for (default: 5)

### 6. Upgrade Workflow

Complete upgrade workflow including proxy upgrade and role updates.

```bash
npx hardhat upgradeWorkflow --proxy <proxy_address> --upgrade-to <contract_name> --network <network>
```

- When `--upgrade-to TokenV2_2` the task will automatically execute `initializeV2_2()` after the proxy upgrade. If the proxy owner differs from the local signer and is a Safe, the initializer is proposed to the Safe automatically.

**Parameters:**
- `--proxy` (required): The address of the proxy contract
- `--upgrade-to` (required): Name of the contract to upgrade to
- `--implementation` (optional): Address of the implementation contract
- `--minter` (optional): Minter address for the token
- `--admin` (optional): Admin address for the token
- `--minter-allowed-amount` (optional): Initial mint allowance amount (default: "1000000")
- `--default-managers` (flag): Use default managers from configuration file
- `--is-safe` (flag): Indicate if admin and minter are on Safe
- `--verify` (flag): Verify contracts on explorers
- `--wait-for-confirmations` (flag): Wait for Safe confirmations
- `--confirmations` (optional): Number of block confirmations to wait for (default: 5)

### 7. Get Proxy Information

Retrieve detailed information about a proxy contract.

```bash
npx hardhat getProxyInformation <proxy_address> --network <network>
```

**Parameters:**
- `<proxy_address>` (positional, required): The address of the proxy contract

### 8. Update Proxy Information

Update proxy roles and configuration.

```bash
npx hardhat updateProxyInformation --proxy <proxy_address> --network <network>
```

**Parameters:**
- `--proxy` (required): The address of the proxy contract
- `--minter` (optional): Minter address for the token
- `--admin` (optional): Admin address for the token
- `--minter-allowed-amount` (optional): Initial mint allowance amount (default: "1000000")
- `--tag` (optional): Tag of the token for configuration lookup
- `--default-managers` (flag): Use default managers from configuration file
- `--is-safe` (flag): Indicate if admin and minter are on Safe
- `--wait-for-confirmations` (flag): Wait for Safe confirmations
- `--confirmations` (optional): Number of block confirmations to wait for (default: 5)

## Configuration

The project uses configuration files to manage different network settings and role assignments. Configuration files should be placed in the appropriate directory and referenced using the `--tag` parameter or `--default-managers` flag.

## Safe Integration

The project supports Gnosis Safe integration for multi-signature operations. When using Safe:

- Use the `--wait-for-confirmations` flag to wait for transaction confirmations
- Use the `--is-safe` flag to indicate Safe-managed addresses
- The system will automatically propose transactions to the Safe instead of executing them directly

## Networks

Configure your networks in `hardhat.config.ts`. Common networks include:
- `localhost` - Local development
- `mainnet` - Ethereum mainnet
- `polygon` - Polygon mainnet
- `moonbeam` - Moonbeam network

## Examples

### Deploy and setup a new token:
```bash
npx hardhat deployToken --network moonbeam --implementation TokenV2_2
```

### Mint tokens with automatic allowance management:
```bash
npx hardhat mint --proxy 0x123... --to 0x456... --amount 1000 --default-managers --network moonbeam
```

### Upgrade a proxy contract:
```bash
npx hardhat upgradeWorkflow --proxy 0x123... --upgrade-to TokenV2_2 --verify --wait-for-confirmations --network moonbeam
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.
