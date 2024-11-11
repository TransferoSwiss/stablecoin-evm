import { task } from "hardhat/config";
import { verify } from '../helpers/verifier';
import { deploy } from '../helpers/deployer';
import '@openzeppelin/hardhat-upgrades';
import { confirmOperation, getRoleConfigurationByNetwork, tokens } from "../helpers/utils";


task("deployToken", "Deploy token with proxy")
  .addParam("token", "Token to deploy")
  .addOptionalParam("minter", "Minter of the token")
  .addOptionalParam("admin", "Admin of the token")
  .addOptionalParam("minterAllowedAmount", "Initial mint allowance amount", "1000000")
  .addFlag("verify", "Verify contracts on explorers")
  .addFlag("defaultManagers", "Use default managers stored on the configuration file to set admin and minter")
  .setAction(async (taskArgs, hre) => {
    
    const tokenConfig = tokens[taskArgs.token];
    if (!tokenConfig) {
      console.error("Invalid token parameter");
      return;
    }
    
    let rolesConfig = null;
    if (taskArgs.defaultManagers) {
      if (taskArgs.minter || taskArgs.admin) {
        console.error("Error: When using --default-managers, minter and admin are not needed");
        return;
      }
      rolesConfig = getRoleConfigurationByNetwork(hre.network.name);
    }
    
    const [deployer] = await hre.ethers.getSigners();
    const deployerAddr = await deployer.getAddress();
    
    const minter = rolesConfig?.minter ?? taskArgs.minter ?? deployerAddr;
    const admin = rolesConfig?.admin ?? taskArgs.admin ?? deployerAddr;

    // Verify if the provided address is a valid Ethereum address
    if (!hre.ethers.utils.isAddress(minter)) {
      console.error("Error: Minter is an invalid Ethereum address");
      return;
    }
    if (!hre.ethers.utils.isAddress(admin)) {
      console.error("Error: Admin is an invalid Ethereum address");
      return;
    }

    console.log(`Using deployer address as ${deployerAddr}`);
    console.log(`Using minter address as ${minter}`);
    console.log(`Using admin address as ${admin}`);

    const proceed = await confirmOperation('Do you want to proceed with the deployment? (y/n): ');

    if (!proceed) {
      console.warn('Deployment aborted by the user.');
      return;
    }

    console.log('Deploying contracts...');
    const addresses = await deploy(hre, tokenConfig.name, tokenConfig.symbol, tokenConfig.currency, tokenConfig.decimals,
      minter, admin, taskArgs.minterAllowedAmount, deployerAddr);
    console.log(addresses);

    if (taskArgs.verify) {
      console.log("Verifying contracts...");
      await verify(hre, addresses.proxy.address, []);
    }
  });
