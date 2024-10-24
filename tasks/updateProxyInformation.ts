import { task } from "hardhat/config";
import { update } from '../helpers/deployer';


task("updateProxyInformation", "Update proxy information")
  .addParam("proxy", "The address of the Proxy contract")
  .addOptionalParam("minter", "Minter of the token")
  .addOptionalParam("admin", "Admin of the token")
  .addOptionalParam("initialMintAmount", "Initial mint allowance amount", "1000000")
  .setAction(async (taskArgs, hre) => {
    console.log('Updating contracts...');
    const addresses = await update(hre, taskArgs.proxy, taskArgs.minter, taskArgs.admin, taskArgs.initialMintAmount);
    console.log(addresses);
  });
