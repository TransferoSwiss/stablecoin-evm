require('dotenv').config();

module.exports = {
    networks: {
      shasta: {
        privateKey: process.env.PRIVATE_KEY_SHASTA,
        consume_user_resource_percent: 30,
        fee_limit: 100000000,
        fullHost: "https://api.shasta.trongrid.io",
        network_id: "*"
      },
      development: {
        privateKey: process.env.PRIVATE_KEY_SHASTA,
        fullHost: "http://127.0.0.1:9090",
        network_id: "*"
      }
    },
    compilers: {
      solc: {
        version: '0.8.6'  // Match the Solidity version used in your contracts
      }
    }
  };
  