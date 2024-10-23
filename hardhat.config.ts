import dotenv from 'dotenv';
import { HardhatUserConfig } from "hardhat/config";

import "@nomicfoundation/hardhat-toolbox";
import '@typechain/hardhat';
import '@nomiclabs/hardhat-ethers';
import "solidity-coverage";
import "hardhat-gas-reporter";
import "hardhat-log-remover";
import "hardhat-contract-sizer";
import "@openzeppelin/hardhat-upgrades";
import "hardhat-abi-exporter";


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
      goerli: etherscanAPIKey,
      sepolia: etherscanAPIKey,
      polygonMumbai: polygonscanAPIKey,
      polygon: polygonscanAPIKey,
      bscTestnet: bscscanAPIKey,
      bsc: bscscanAPIKey,
      moonbeam: moonscanAPIKey,
      moonbaseAlpha: moonscanAPIKey,
      arbitrumOne: arbiscanAPIKey,
      arbitrumGoerli: arbiscanAPIKey,
      arbitrumSepolia: arbiscanAPIKey,
      avalanche: snowtraceAPIKey,
      avalancheFujiTestnet: snowtraceAPIKey,
      mantle: etherscanAPIKey,
      mantleTestnet: etherscanAPIKey,
      gnosis: gnosisscanAPIKey,
      base: basescanAPIKey,
      optimisticEthereum: optimismAPIKey,
      celo: celoscanAPIKey,
      chiliz: celoscanAPIKey,
      rsk: celoscanAPIKey
    },
    customChains: [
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
        network: "base",
        chainId: 8453,
        urls: {
          apiURL: "https://api.basescan.org/api",
          browserURL: "https://basescan.org/"
        }
      },
      {
        network: "arbitrumSepolia",
        chainId: 421614,
        urls: {
          apiURL: "https://api-sepolia.arbiscan.io/api",
          browserURL: "https://sepolia.arbiscan.io/"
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
      },
    ]
  },
  networks: {
    hardhat: {
      allowUnlimitedContractSize: true
    },
    localhost: {
      url: "http://127.0.0.1:8545",
    },
    bscTestnet: {
      url: process.env.BSC_TESTNET_RPC_ENDPOINT,
      accounts: [privateKey],
      gas: 12450000
    },
    bsc: {
      url: process.env.BSC_RPC_ENDPOINT,
      accounts: [privateKey],
      gas: 12450000
    },
    mainnet: {
      url: process.env.MAINNET_RPC_ENDPOINT,
      accounts: [privateKey],
      gas: 12450000
    },
    sepolia: {
      url: process.env.SEPOLIA_RPC_ENDPOINT,
      accounts: [privateKey],
      gas: 12450000
    },
    polygonMumbai: {
      url: process.env.MUMBAI_RPC_ENDPOINT,
      accounts: [privateKey],
      gas: 12450000
    },
    polygon: {
      url: process.env.POLYGON_RPC_ENDPOINT,
      accounts: [privateKey],
      gas: 12450000
    },
    zeniq: {
      url: process.env.ZENIQ_RPC_ENDPOINT,
      accounts: [privateKey]
    },
    moonbeam: {
      url: process.env.MOONBEAM_RPC_ENDPOINT,
      accounts: [privateKey],
      gas: 12450000
    },
    moonbaseAlpha: {
      url: process.env.MOONBASE_RPC_ENDPOINT,
      accounts: [privateKey],
      gas: 12450000
    },
    arbitrumOne: {
      url: process.env.ARBITRUM_RPC_ENDPOINT,
      accounts: [privateKey],
      gas: 12450000
    },
    arbitrumGoerli: {
      url: process.env.ARBITRUM_GOERLI_RPC_ENDPOINT,
      accounts: [privateKey],
      gas: 12450000
    },
    arbitrumSepolia: {
      url: process.env.ARBITRUM_SEPOLIA_RPC_ENDPOINT,
      accounts: [privateKey],
      gas: 12450000
    },
    avalanche: {
      url: process.env.AVALANCHE_RPC_ENDPOINT,
      accounts: [privateKey],
      gas: 12450000
    },
    avalancheFujiTestnet: {
      url: process.env.AVALANCHE_FUJI_RPC_ENDPOINT,
      accounts: [privateKey],
      gas: 12450000
    },
    mantle: {
      url: process.env.MANTLE_RPC_ENDPOINT,
      accounts: [privateKey],
      gas: 12450000
    },
    mantleTestnet: {
      url: process.env.MANTLE_TESTNET_RPC_ENDPOINT,
      accounts: [privateKey],
      gas: 12450000
    },
    gnosis: {
      url: process.env.GNOSIS_RPC_ENDPOINT,
      accounts: [privateKey],
      gas: 12450000
    },
    base: {
      url: process.env.BASE_RPC_ENDPOINT,
      accounts: [privateKey],
      gas: 12450000
    },
    optimisticEthereum: {
      url: process.env.OPTIMISM_RPC_ENDPOINT,
      accounts: [privateKey],
      gas: 12450000
    },
    celo: {
      url: process.env.CELO_RPC_ENDPOINT,
      accounts: [privateKey],
      gas: 12450000
    },
    chiliz: {
      url: process.env.CHILIZ_RPC_ENDPOINT,
      accounts: [privateKey],
      gas: 12450000
    },
    rsk: {
      url: process.env.RSK_RPC_ENDPOINT,
      accounts: [privateKey],
      gas: 12450000
    }
  },
  gasReporter: {
    currency: 'USD',
    gasPrice: 150,
    enabled: (process.env.REPORT_GAS) ? true : false,
    coinmarketcap: process.env.COINMARKETCAP_KEY,
  },
  abiExporter: [
    {
      path: './abi/pretty',
      pretty: true,
    },
    {
      path: './abi/ugly',
      pretty: false,
    },
  ]
}

export default config;
