import { task } from "hardhat/config";
import { deploy } from '../helpers/deployer';
import '@openzeppelin/hardhat-upgrades';
import { confirmOperation, getRoleConfigurationByNetwork, RoleConfiguration, tokens } from "../helpers/utils";
import { verifyContract } from "../helpers/verifier";


task("deployToken", "Deploy token with proxy")
  .addParam("token", "Token to deploy")
  .addOptionalParam("minter", "Minter of the token")
  .addOptionalParam("admin", "Admin of the token")
  .addOptionalParam("minterAllowedAmount", "Initial mint allowance amount", "1000000")
  .addOptionalParam("implementation", "Implementation contract to deploy (TokenV2_1 or TokenV2_2)", "TokenV2_2")
  .addOptionalParam("tag", "Tag of the token")
  .addFlag("verify", "Verify contracts on explorers")
  .addFlag("defaultManagers", "Use default managers stored on the configuration file to set admin and minter")
  .setAction(async (taskArgs, hre) => {
    const { token, minter, admin, minterAllowedAmount, verify, defaultManagers, tag, implementation } = taskArgs;

    const tokenConfig = tokens[token];
    if (!tokenConfig) {
      console.error("Invalid token parameter");
      return;
    }

    if (!["TokenV2_1", "TokenV2_2"].includes(implementation)) {
      console.error("Invalid implementation parameter. Allowed values: TokenV2_1, TokenV2_2");
      return;
    }

    const [deployer] = await hre.ethers.getSigners();
    const deployerAddr = await deployer.getAddress();

    let rolesConfig = null;
    if (defaultManagers) {
      if (minter || admin) {
        console.error("Error: When using --default-managers, minter and admin are not needed");
        return;
      }
      rolesConfig = await getRoleConfigurationByNetwork(hre.network.name, tag);
    } else {
      rolesConfig = {
        minter: minter ?? deployerAddr,
        admin: admin ?? deployerAddr
      } as RoleConfiguration;
    }

    // Verify if the provided address is a valid Ethereum address
    if (!hre.ethers.utils.isAddress(rolesConfig.minter)) {
      console.error("Error: Minter is an invalid Ethereum address");
      return;
    }
    if (!hre.ethers.utils.isAddress(rolesConfig.admin)) {
      console.error("Error: Admin is an invalid Ethereum address");
      return;
    }

    console.log(`Deploying token ${tokenConfig.symbol}`);
    console.log(`Using deployer address as ${deployerAddr}`);
    console.log(`Using ${rolesConfig.isSafe ? "Safe " : ""}minter address as ${rolesConfig.minter}`);
    console.log(`Using ${rolesConfig.isSafe ? "Safe " : ""}admin address as ${rolesConfig.admin}`);

    const proceed = await confirmOperation('Do you want to proceed with the deployment? (y/n): ');

    if (!proceed) {
      console.warn('Deployment aborted by the user.');
      return;
    }

    console.log('Deploying contracts...');
    const addresses = await deploy(hre, tokenConfig.name, tokenConfig.symbol, tokenConfig.currency, tokenConfig.decimals,
      rolesConfig, minterAllowedAmount, deployerAddr, implementation);
    console.log(addresses);

    if (verify) {
      console.log("Verifying contracts...");
      await verifyContract(hre, addresses.proxy.address, []);
    }
  });
