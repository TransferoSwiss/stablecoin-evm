// scripts/upgrade.ts
import { ethers, upgrades } from "hardhat";
import { ContractFactory } from "ethers";

async function main() {
  // Get the proxy address from command line arguments
  const proxyAddress = process.argv[2]; // The first argument after the script name

  if (!proxyAddress) {
    console.error("Error: Please provide the proxy contract address as an argument");
    process.exit(1);
  }

  // Verify if the provided address is a valid Ethereum address
  if (!ethers.utils.isAddress(proxyAddress)) {
    console.error("Error: Invalid Ethereum address provided");
    process.exit(1);
  }

  // Get the contract factory for the new implementation
  const TokenV2_1: ContractFactory = await ethers.getContractFactory("TokenV2_1"); // Replace TokenV2 with your upgraded contract
  
  console.log(`Upgrading Token at proxy address: ${proxyAddress}...`);

  // Perform the upgrade
  const upgraded = await upgrades.upgradeProxy(proxyAddress, TokenV2_1);

  console.log("Token has been upgraded to TokenV2_1 at address:", upgraded.address);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
