import { ethers } from "hardhat";

async function main() {
  // Get the proxy address and new pauser address from command-line arguments
  const proxyAddress = process.argv[2];  // First argument: proxy contract address
  const newPauserAddress = process.argv[3];  // Second argument: new pauser address

  // Validate that both arguments are provided
  if (!proxyAddress || !newPauserAddress) {
    console.error("Error: Please provide the proxy contract address and new pauser address as arguments");
    process.exit(1);
  }

  // Verify if the provided proxy address is a valid address
  if (!ethers.utils.isAddress(proxyAddress)) {
    console.error("Error: Invalid proxy contract address provided");
    process.exit(1);
  }

  // Verify if the provided new pauser address is a valid address
  if (!ethers.utils.isAddress(newPauserAddress)) {
    console.error("Error: Invalid new pauser address provided");
    process.exit(1);
  }

  // Get the upgraded contract instance
  const token = await ethers.getContractAt("TokenV2_1", proxyAddress);
  
  // Call the new function from the upgraded contract to update the pauser
  await token.updatePauser(newPauserAddress);
  
  // Check if the pauser has been updated
  const updatedPauser = await token.pauser();
  console.log("Pauser updated to:", updatedPauser);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
