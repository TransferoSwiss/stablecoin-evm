# Managed ERC-20 

This repository contains the implementation for a managed ERC-20 smart contract with features such as being upgradable via OpenZeppelin Proxy pattern, pausable, having a blacklist, and other features.

The smartcontract is written in Solidity and is meant to be deployed on various EVM-compatible blockchains.

## Features 
 
- The contract is an ERC20 token with a few additional features:
  - It has an owner (with certain permissions).

  - It can be paused/unpaused by the owner or pauser.

  - It has a blacklist functionality.

  - It has a master minter who can mint tokens and add/remove other minters.

## Pre-requisites 

You need to have the following installed:
 
- [Node.js](https://nodejs.org/)
 
- [npm](https://www.npmjs.com/)
 
- [Hardhat](https://hardhat.org/)
 
- [Hardhat Deploy](https://hardhat.org/plugins/hardhat-deploy.html)

## Setup 

1. Clone the repository:


```bash
git clone git@github.com:TransferoSwiss/stablecoin.git
```

1. Install dependencies:


```bash
yarn
```

1. Compile:


```bash
yarn hardhat compile
```

1. Unit tests:


```bash
REPORT_GAS=true yarn hardhat test
```

1. Run local node if you need to deploy locally:


```bash
yarn hardhat node
```

1. Deploy the contracts (change the name of the network, see Hardhat config):


```bash
yarn hardhat run scripts/deploy.ts --network NETWORK_NAME
```

## Upgrade Script 

The contract is designed to be upgradable using the OpenZeppelin Proxy pattern. To upgrade the contract on any network, use the following instructions:

### 1. Upgrade the Proxy Contract 

You can upgrade the deployed proxy to a new implementation by running the upgrade script.

#### Example of upgrade script usage: 


```bash
yarn hardhat run scripts/upgrade.ts --network NETWORK_NAME <PROXY_ADDRESS>
```

Where:

- `NETWORK_NAME` is the network you are targeting (e.g., `goerli`, `mainnet`, etc.).
 
- `<PROXY_ADDRESS>` is the address of the proxy contract to be upgraded.
The upgrade script will upgrade the proxy contract to a new implementation, which should be defined in the `upgrade.ts` script.
### 2. Test the Upgrade 

After upgrading the proxy, you can test that the contract has been correctly upgraded by running the test upgrade script.

#### Example of test upgrade script usage: 


```bash
yarn hardhat run scripts/testUpgrade.ts --network NETWORK_NAME <PROXY_ADDRESS> <NEW_PAUSER_ADDRESS>
```

Where:
 
- `<PROXY_ADDRESS>` is the address of the proxy contract.
 
- `<NEW_PAUSER_ADDRESS>` is the new pauser address to be set.

This script will test the functionality of the new contract by attempting to set a new pauser.

### Important Notes 

- Ensure that both the proxy address and the new pauser address are valid Ethereum addresses.

- Make sure the upgraded contract has the required functionality before running the test script.

## Docker Integration 

To simplify environment setup, deployment, and testing, Docker can be used. This ensures consistent environments across different machines and simplifies the process of managing dependencies.

### Building the Docker Image 

1. Build the Docker image using the provided Dockerfile:


```bash
docker build -t stablecoin-v2 .
```

### Running Commands Using Docker 
 
- **To run the Hardhat node** :


```bash
docker run -p 8545:8545 stablecoin-v2 npx hardhat node
```
 
- **To compile contracts** :


```bash
docker run stablecoin-v2 npx hardhat compile
```
 
- **To run tests** :


```bash
docker run stablecoin-v2 npx hardhat test
```

- **To deploy contracts** :


```bash
docker run stablecoin-v2 npx hardhat run scripts/deploy.ts --network NETWORK_NAME
```

- **To upgrade contracts** :


```bash
docker run stablecoin-v2 npx hardhat run scripts/upgrade.ts --network NETWORK_NAME <PROXY_ADDRESS>
```
 
- **To test upgrade contracts** :


```bash
docker run stablecoin-v2 npx hardhat run scripts/testUpgrade.ts --network NETWORK_NAME <PROXY_ADDRESS> <NEW_PAUSER_ADDRESS>
```

## Verifying Contract - if needed 

1. Verify on Etherscan-like platforms:
We are using the [Hardhat Verify Plugin](https://hardhat.org/hardhat-runner/plugins/nomicfoundation-hardhat-verify) , which allows us to verify our contracts in blockchain explorers that use the Etherscan platform.
Example:


```bash
yarn hardhat verify --network NETWORK_NAME --contract contracts/Token.sol:Token CONTRACT_ADDRESS CONSTRUCTOR_ARGUMENTS
```

## Mint Tokens 
To mint tokens in a testnet, you can run this command with the right parameters, but remember that the `SAFEADMIN` environment variable address must be equal to the address of the deployer wallet.

```bash
yarn hardhat mint --contract CONTRACT_ADDRESS --to RECIPIENT_ADDRESS --amount AMOUNT
```


---


Copyright (c) 2024 Transfero.