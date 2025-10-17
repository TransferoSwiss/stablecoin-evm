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
    apiKey: etherscanAPIKey,
    customChains: [
      {
        network: "sepolia",
        chainId: 11155111,
        urls: {
          apiURL: getEtherscanApiUrl(11155111),
          browserURL: "https://sepolia.etherscan.io"
        }
      },
      {
        network: "arbitrumSepolia",
        chainId: 421614,
        urls: {
          apiURL: getEtherscanApiUrl(421614),
          browserURL: "https://sepolia.arbiscan.io/"
        }
      },
      {
        network: "polygonAmoy",
        chainId: 80002,
        urls: {
          apiURL: getEtherscanApiUrl(80002),
          browserURL: "https://amoy.polygonscan.com/"
        }
      },
      {
        network: "mantleTestnet",
        chainId: 5001,
        urls: {
          apiURL: getEtherscanApiUrl(5001),
          browserURL: "https://explorer.testnet.mantle.xyz"
        }
      },
      {
        network: "mantle",
        chainId: 5000,
        urls: {
          apiURL: getEtherscanApiUrl(5000),
          browserURL: "https://explorer.mantle.xyz"
        }
      },
      {
        network: "baseSepolia",
        chainId: 84532,
        urls: {
          apiURL: getEtherscanApiUrl(84532),
          browserURL: "https://sepolia.basescan.org/"
        }
      },
      {
        network: "celo",
        chainId: 42220,
        urls: {
          apiURL: getEtherscanApiUrl(42220),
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
      },
      {
        network: "base",
        chainId: 8453,
        urls: {
          apiURL: getEtherscanApiUrl(8453),
          browserURL: "https://basescan.org/"
        }
      },
      {
        network: "xdc",
        chainId: 50,
        urls: {
          apiURL: getEtherscanApiUrl(50),
          browserURL: "https://xdcscan.com/"
        }
      },
      {
        network: "linea",
        chainId: 59144,
        urls: {
          apiURL: getEtherscanApiUrl(59144),
          browserURL: "https://lineascan.build/"
        }
      },
      {
        network: "sonic",
        chainId: 146,
        urls: {
          apiURL: getEtherscanApiUrl(146),
          browserURL: "https://sonicscan.org/"
        }
      },
      {
        network: "unichain",
        chainId: 130,
        urls: {
          apiURL: getEtherscanApiUrl(130),
          browserURL: "https://uniscan.xyz/"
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
      accounts: [privateKey]
    },
    sepolia: {
      url: getRpcUrl("sepolia"),
      accounts: [privateKey]
    },
    bscTestnet: {
      url: getRpcUrl("bscTestnet"),
      accounts: [privateKey]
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
      accounts: [privateKey]
    },
    moonbaseAlpha: {
      url: getRpcUrl("moonbaseAlpha"),
      accounts: [privateKey]
    },
    arbitrumOne: {
      url: getRpcUrl("arbitrumOne"),
      accounts: [privateKey]
    },
    arbitrumSepolia: {
      url: getRpcUrl("arbitrumSepolia"),
      accounts: [privateKey]
    },
    avalanche: {
      url: getRpcUrl("avalanche"),
      accounts: [privateKey]
    },
    avalancheFujiTestnet: {
      url: getRpcUrl("avalancheFujiTestnet"),
      accounts: [privateKey]
    },
    mantle: {
      url: getRpcUrl("mantle"),
      accounts: [privateKey]
    },
    mantleTestnet: {
      url: getRpcUrl("mantleTestnet"),
      accounts: [privateKey]
    },
    gnosis: {
      url: getRpcUrl("gnosis"),
      accounts: [privateKey]
    },
    base: {
      url: getRpcUrl("base"),
      accounts: [privateKey]
    },
    baseSepolia: {
      url: getRpcUrl("baseSepolia"),
      accounts: [privateKey]
    },
    optimisticEthereum: {
      url: getRpcUrl("optimisticEthereum"),
      accounts: [privateKey]
    },
    celo: {
      url: getRpcUrl("celo"),
      accounts: [privateKey]
    },
    chiliz: {
      url: getRpcUrl("chiliz"),
      accounts: [privateKey]
    },
    rsk: {
      url: getRpcUrl("rsk"),
      accounts: [privateKey]
    },
    xdc: {
      url: getRpcUrl("xdc"),
      accounts: [privateKey]
    },
    linea: {
      url: getRpcUrl("linea"),
      accounts: [privateKey]
    },
    sonic: {
      url: getRpcUrl("sonic"),
      accounts: [privateKey]
    },
    unichain: {
      url: getRpcUrl("unichain"),
      accounts: [privateKey]
    }
  },
  gasReporter: {
    currency: 'USD',
    enabled: process.env.REPORT_GAS == "true" ? true : false,
    outputFile: 'gas-report.txt',
    L1: "ethereum",
    L1Etherscan: etherscanAPIKey,
    gasPriceApi: `https://api.etherscan.io/v2/api?module=proxy&action=eth_gasPrice&chainid=1${etherscanAPIKey ? `&apikey=${etherscanAPIKey}` : ""}`,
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

function getEtherscanApiUrl(chainId: number): string {
  return "https://api.etherscan.io/v2/api?chainid=" + chainId;
}

export default config;
