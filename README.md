# Managed ERC-20

This repository contains the implementation for a managed ERC-20 smart contract with features such as being upgradable via Openzeppelin Proxy pattern, pausable and having a blacklist and others.

The smart contract is written in Solidity and is meant to be deployed on the various EVM-compatible blockchains.

## Features

- The contract is an ERC20 token with a few additional features:
  - It has an owner (with certain permissions).
  - It can be paused/unpaused by the owner.
  - It has a blacklist functionality.
  - It has a master minter that can mint tokens and add remove other minters.

## Pre-requisites

You need to have the following installed:

- [Node.js](https://nodejs.org/)
- [npm](https://www.npmjs.com/)
- [Hardhat](https://hardhat.org/)
- [Hardhat Deploy](https://hardhat.org/plugins/hardhat-deploy.html)

## Setup

1. Clone the repository

```bash
git clone git@github.com:TransferoSwiss/stablecoin.git
```


1. Install dependencies

```bash
yarn
```


1. Compile

```bash
npx hardhat compile
```


1. Unit tests

```bash
REPORT_GAS=true npx hardhat test
```


1. Run local node if you need to deploy locally

```bash
yarn hardhat node
```


1. Deploy the contracts, change the name of the network. See hardhat config

```bash
yarn hardhat run scripts/deploy.ts --network NETWORK_NAME
```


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


## Verifying Contract - if needed
1. Verify in Etherscan like platforms

We are using [hardhat verify plugin](https://hardhat.org/hardhat-runner/plugins/nomicfoundation-hardhat-verify)  that allows us to verify our contracts in blockchain explorers that uses etherscan platform.

Example

```bash
yarn hardhat verify --network NETWORK_NAME --contract contracts/Token.sol:Token CONTRACT_ADDRESS CONSTRUCTOR_ARGUMENTS
```


## Mint tokens

To mint tokens in testnet you can run this command inserting the right parameters, but remember that the SAFEADMIN env address must be equal the address of the deployer wallet.

```bash
yarn hardhat mint --contract CONTRACT_ADDRESS --to RECIPIENT_ADDRESS --amount AMOUNT
```



Copyright (c) 2023 Transfero.