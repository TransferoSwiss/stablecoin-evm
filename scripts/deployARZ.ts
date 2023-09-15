import { ethers, upgrades } from "hardhat";
import { verify } from './helpers/verifier';
import { deploy } from './helpers/deployer';

async function main() {
  const [deployer] = await ethers.getSigners();
  const deployerAddr = await deployer.getAddress();

  const name = "ARZ Token";
  const symbol = "ARZ";
  const currency = "ARZ Token";
  const decimalsStr = "18";
  const masterMinter = deployerAddr;
  const pauser = deployerAddr;
  const blacklister = deployerAddr;
  const initialMintAmount = "1000000"; // 1 million

  console.log('deploying contracts...');
  const deployed = await deploy(name, symbol, currency, decimalsStr, masterMinter, pauser, blacklister, initialMintAmount);
  console.log(deployed);

  if (process.env.VERIFY_CONTRACTS === 'true') {
    console.log("Verifying contracts...");
    const verified = await verify(
      deployed.deployedAddresses.proxyAddress, 
      [name, symbol, currency, decimalsStr, masterMinter, pauser, blacklister, deployerAddr]);
  }
}

main()
  .then(() => process.exit(0))
  .catch(error => {
    console.error(error);
    process.exit(1);
  });
