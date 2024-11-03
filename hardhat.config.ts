import dotenv from 'dotenv';
import { HardhatUserConfig } from "hardhat/config";
import { readJsonFile } from './helpers/utils';

import "@typechain/hardhat";
import "@nomicfoundation/hardhat-chai-matchers";
import "@nomiclabs/hardhat-etherscan";
import "solidity-coverage";
import "hardhat-gas-reporter";
import "hardhat-log-remover";
import "hardhat-contract-sizer";
import "hardhat-abi-exporter";
import "solidity-docgen";

const result = dotenv.config()

const privateKey = process.env.PRIVATE_KEY || "";
const etherscanAPIKey = process.env.ETHERSCAN_API_KEY || "";
const polygonscanAPIKey = process.env.POLYGONSCAN_API_KEY || "";
const bscscanAPIKey = process.env.BSCSCAN_API_KEY || "";
const moonscanAPIKey = process.env.MOONSCAN_API_KEY || "";
const arbiscanAPIKey = process.env.ARBISCAN_API_KEY || "";
const snowtraceAPIKey = process.env.SNOWTRACE_API_KEY || "";
const gnosisscanAPIKey = process.env.GNOSISSCAN_API_KEY || "";
const basescanAPIKey = process.env.BASESCAN_API_KEY || "";
const optimismAPIKey = process.env.OPTIMISM_API_KEY || "";
const celoscanAPIKey = process.env.CELOSCAN_API_KEY || "";

if (result.error) {
  throw result.error;
}

// Imported after dotenv incase any of these need env variables
import './tasks/index';

const defaultRpcUrls = readJsonFile('./defaultRpcUrls.json');

const config: HardhatUserConfig = {
  defaultNetwork: 'hardhat',
  solidity: {
    version: "0.8.25",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      }
    }
  },
  typechain: {
    outDir: 'src/types',
    target: 'ethers-v5',
  },
  etherscan: {
    apiKey: {
      mainnet: etherscanAPIKey,
      sepolia: etherscanAPIKey,
      polygon: polygonscanAPIKey,
      polygonAmoy: polygonscanAPIKey,
      bscTestnet: bscscanAPIKey,
      bsc: bscscanAPIKey,
      moonbeam: moonscanAPIKey,
      moonbaseAlpha: moonscanAPIKey,
      arbitrumOne: arbiscanAPIKey,
      arbitrumSepolia: arbiscanAPIKey,
      avalanche: snowtraceAPIKey,
      avalancheFujiTestnet: snowtraceAPIKey,
      mantle: etherscanAPIKey,
      mantleTestnet: etherscanAPIKey,
      gnosis: gnosisscanAPIKey,
      base: basescanAPIKey,
      baseSepolia: basescanAPIKey,
      optimisticEthereum: optimismAPIKey,
      celo: celoscanAPIKey,
      chiliz: celoscanAPIKey,
      rsk: celoscanAPIKey
    },
    customChains: [
      {
        network: "arbitrumSepolia",
        chainId: 421614,
        urls: {
          apiURL: "https://api-sepolia.arbiscan.io/api",
          browserURL: "https://sepolia.arbiscan.io/"
        }
      },
      {
        network: "polygonAmoy",
        chainId: 80002,
        urls: {
          apiURL: "https://api-amoy.polygonscan.com/api",
          browserURL: "https://amoy.polygonscan.com/"
        }
      },
      {
        network: "mantleTestnet",
        chainId: 5001,
        urls: {
          apiURL: "https://explorer.testnet.mantle.xyz/api",
          browserURL: "https://explorer.testnet.mantle.xyz"
        }
      },
      {
        network: "mantle",
        chainId: 5000,
        urls: {
          apiURL: "https://explorer.mantle.xyz/api",
          browserURL: "https://explorer.mantle.xyz"
        }
      },
      {
        network: "baseSepolia",
        chainId: 84532,
        urls: {
          apiURL: "https://api-sepolia.basescan.org/api",
          browserURL: "https://sepolia.basescan.org/"
        }
      },
      {
        network: "celo",
        chainId: 42220,
        urls: {
          apiURL: "https://api.celoscan.io/api",
          browserURL: "https://celoscan.io/"
        }
      },
      {
        network: "chiliz",
        chainId: 88888,
        urls: {
          apiURL: "https://scan.chiliz.com/api",
          browserURL: "https://scan.chiliz.com/"
        }
      },
      {
        network: "rsk",
        chainId: 30,
        urls: {
          apiURL: "https://eth.blockscout.com/api",
          browserURL: "https://rootstock.blockscout.com/"
        }
      }
    ]
  },
  networks: {
    hardhat: {
      allowUnlimitedContractSize: true
    },
    localhost: {
      url: "http://127.0.0.1:8545",
    },
    mainnet: {
      url: getRpcUrl("mainnet"),
      accounts: [privateKey],
      gas: 12450000
    },
    sepolia: {
      url: getRpcUrl("sepolia"),
      accounts: [privateKey],
      gas: 12450000
    },
    bscTestnet: {
      url: getRpcUrl("bscTestnet"),
      accounts: [privateKey],
      gas: 12450000
    },
    bsc: {
      url: getRpcUrl("bsc"),
      accounts: [privateKey],
      gas: 12450000
    },
    polygon: {
      url: getRpcUrl("polygon"),
      accounts: [privateKey],
      gasPrice: 50000000000
    },
    polygonAmoy: {
      url: getRpcUrl("polygonAmoy"),
      accounts: [privateKey],
      gas: 12450000
    },
    zeniq: {
      url: getRpcUrl("zeniq"),
      accounts: [privateKey]
    },
    moonbeam: {
      url: getRpcUrl("moonbeam"),
      accounts: [privateKey],
      gas: 12450000
    },
    moonbaseAlpha: {
      url: getRpcUrl("moonbaseAlpha"),
      accounts: [privateKey],
      gas: 12450000
    },
    arbitrumOne: {
      url: getRpcUrl("arbitrumOne"),
      accounts: [privateKey],
      gas: 12450000
    },
    arbitrumSepolia: {
      url: getRpcUrl("arbitrumSepolia"),
      accounts: [privateKey],
      gas: 12450000
    },
    avalanche: {
      url: getRpcUrl("avalanche"),
      accounts: [privateKey],
      gas: 12450000
    },
    avalancheFujiTestnet: {
      url: getRpcUrl("avalancheFujiTestnet"),
      accounts: [privateKey],
      gas: 12450000
    },
    mantle: {
      url: getRpcUrl("mantle"),
      accounts: [privateKey],
      gas: 12450000
    },
    mantleTestnet: {
      url: getRpcUrl("mantleTestnet"),
      accounts: [privateKey],
      gas: 12450000
    },
    gnosis: {
      url: getRpcUrl("gnosis"),
      accounts: [privateKey],
      gas: 12450000
    },
    base: {
      url: getRpcUrl("base"),
      accounts: [privateKey],
      gas: 12450000
    },
    baseSepolia: {
      url: getRpcUrl("baseSepolia"),
      accounts: [privateKey],
      gas: 12450000
    },
    optimisticEthereum: {
      url: getRpcUrl("optimisticEthereum"),
      accounts: [privateKey],
      gas: 12450000
    },
    celo: {
      url: getRpcUrl("celo"),
      accounts: [privateKey],
      gas: 12450000
    },
    chiliz: {
      url: getRpcUrl("chiliz"),
      accounts: [privateKey],
      gas: 12450000
    },
    rsk: {
      url: getRpcUrl("rsk"),
      accounts: [privateKey],
      gas: 12450000
    }
  },
  docgen: {
    outputDir: "./docs",
    pages: "files",
  },
  gasReporter: {
    currency: 'USD',
    enabled: process.env.REPORT_GAS == "true" ? true : false,
    outputFile: 'gas-report.txt',
    L1: "ethereum",
    L1Etherscan: etherscanAPIKey,
    // L2: "arbitrum",
    // L2Etherscan: arbiscanAPIKey,
    coinmarketcap: process.env.COINMARKETCAP_API_KEY,
    currencyDisplayPrecision: 2
  },
  abiExporter: [
    {
      path: './abi/pretty',
      pretty: true,
      runOnCompile: true
    },
    {
      path: './abi/ugly',
      pretty: false,
      runOnCompile: true
    },
  ]
}

function getRpcUrl(key: string): string {
  const envKey = `${key.toUpperCase()}_RPC_ENDPOINT`;
  const envValue = process.env[envKey];
  return envValue && envValue.trim() !== "" ? envValue : defaultRpcUrls[key];
}

export default config;
