# Mr. Black ERC20 Token Project

This repository contains the implementation for the `MrBlackToken` smart contract which is an ERC20 token that's backed by fiat reserves and has additional features such as being pausable and having a blacklist.

The smart contract is written in Solidity and is meant to be deployed on the various EVM-compatible blockchains.

## Features

- The contract is an ERC20 token with a few additional features:
  - It has an owner (with certain permissions).
  - It can be paused/unpaused by the owner.
  - It has a blacklist functionality.
  - It has a master minter that can mint tokens.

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

2. Install dependencies

```bash
yarn
```

3. Compile

```bash
npx hardhat compile
```

4. Unit tests

```bash
REPORT_GAS=true npx hardhat test
```

5. Run local node if you need to deploy locally

```bash
npx hardhat node
```

6. Deploy the contracts, change the name of the network. See hardhat config

```bash
npx hardhat run scripts/deploy.ts --network NETWORK_NAME
```

## Verifying Contract - if needed

1. Verify in Etherscan like platforms

We are using [hardhat verify plugin](https://hardhat.org/hardhat-runner/plugins/nomicfoundation-hardhat-verify) that allows us to verify our contracts in blockchain explorers that uses etherscan platform.

Example

```bash
npx hardhat verify --network NETWORK_NAME --contract contracts/ARZToken.sol:ARZToken CONTRACT_ADDRESS CONSTRUCTOR_ARGUMENTS
```

## Mint tokens

To mint tokens in testnet you can run this command inserting the right parameters, but remember that the SAFEADMIN env address must be equal the address of the deployer wallet.

```bash
npx hardhat mint --contract CONTRACT_ADDRESS --to RECIPIENT_ADDRESS --amount AMOUNT
```

Copyright (c) 2023 Transfero.
