# BRZ Token Tron Network with Proxy

This repository contains the smart contracts and instructions needed to deploy the BRZ Token on the Tron network using a proxy to enable upgradable contracts.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Docker**: Needed to run a local instance of the Tron network for development.
- **Node.js and Yarn**: Required for running TronBox and other Node.js tools.
- **TronBox**: Used for compiling and deploying Tron smart contracts.

You can install TronBox globally using Yarn:

```bash
yarn global add tronbox
```


## Setup 
1. **Clone the Repository** 

Clone this repository to your local machine to get started with the BRZ Token deployment. 
2. **Install Dependencies** 

Navigate to the project directory and install necessary dependencies:

```bash
yarn install
```
## Running a Local Tron Node

To deploy and test the contracts locally, you will need to run a local Tron node. You can do this easily using Docker:

```bash
docker run -it -p 9090:9090 --rm --name tron tronbox/tre:latest
```


## Compiling Contracts

Before deploying, compile the smart contracts using TronBox to ensure everything is set up correctly:

```bash
rm -rf build
tronbox compile --all
```


## Deploying Contracts

To deploy the contracts to the local Tron network:

```bash
tronbox migrate --reset --verbose-rpc
```


## Testing

After deployment, you may want to run tests to verify that the contracts behave as expected:

```bash
tronbox test
```


## Additional Information 
- For detailed documentation on TronBox, visit the [official TronBox documentation](https://developers.tron.network/reference/tronbox-command-line) . 
- To learn more about smart contract development on Tron, refer to the [Tron Developers Portal](https://developers.tron.network/docs/getting-start) .
## Contributing

Contributions to the BRZ Token project are welcome. Please ensure that your contributions adhere to the project's coding standards and submit a pull request for review.
