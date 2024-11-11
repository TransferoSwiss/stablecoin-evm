import { task } from "hardhat/config";
import { update } from '../helpers/deployer';
import { confirmOperation, getRoleConfigurationByNetwork } from "../helpers/utils";


task("updateProxyInformation", "Update proxy information")
  .addParam("proxy", "The address of the Proxy contract")
  .addOptionalParam("minter", "Minter of the token")
  .addOptionalParam("admin", "Admin of the token")
  .addOptionalParam("minterAllowedAmount", "Initial mint allowance amount", "1000000")
  .addFlag("defaultManagers", "Use default managers stored on the configuration file to set admin and minter")
  .addFlag("kvSigner", "Use a kv secret as the deployer private key")
  .setAction(async (taskArgs, hre) => {

    let rolesConfig = null;
    if (taskArgs.defaultManagers) {
      if (taskArgs.minter || taskArgs.admin) {
        console.error("Error: When using --default-managers, minter and admin are not needed");
        return;
      }
      rolesConfig = getRoleConfigurationByNetwork(hre.network.name);
    }

    const [signer] = await hre.ethers.getSigners();
    const signerAddr = await signer.getAddress();

    const minter = rolesConfig?.minter ?? taskArgs.minter ?? signerAddr;
    const admin = rolesConfig?.admin ?? taskArgs.admin ?? signerAddr;

    // Verify if the provided address is a valid Ethereum address
    if (!hre.ethers.utils.isAddress(minter)) {
      console.error("Error: Minter is an invalid Ethereum address");
      return;
    }
    if (!hre.ethers.utils.isAddress(admin)) {
      console.error("Error: Admin is an invalid Ethereum address");
      return;
    }

    console.log(`Updating proxy address ${taskArgs.proxy}`);
    console.log(`Using signer address as ${signerAddr}`);
    console.log(`Using minter address as ${minter}`);
    console.log(`Using admin address as ${admin}`);

    const proceed = await confirmOperation('Proceed with the update?');

    if (!proceed) {
      console.warn('Update aborted by the user.');
      return;
    }
    
    console.log('Updating contracts...');
    const addresses = await update(hre, taskArgs.proxy, signerAddr, minter, admin, taskArgs.minterAllowedAmount);
    console.log(addresses);
  });
