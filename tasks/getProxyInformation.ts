import { task } from "hardhat/config";
import { getProxyAdminContract } from "../helpers/contractsHelper";
import '@openzeppelin/hardhat-upgrades';

task("getProxyInformation", "Get proxy information")
  .addPositionalParam("proxy", "The address of the proxy contract")
  .setAction(async (taskArgs, hre) => {
    const proxyAdminAddress = await hre.upgrades.erc1967.getAdminAddress(taskArgs.proxy);
    const implementationAddress = await hre.upgrades.erc1967.getImplementationAddress(taskArgs.proxy);

    const token = await hre.ethers.getContractAt("TokenV2_1", taskArgs.proxy);

    const proxyAdmin = await getProxyAdminContract(hre, proxyAdminAddress);

    const proxyMasterMinterAddress = await token.masterMinter();
    const proxyOwnerAddress = await token.owner();
    const proxyPauserAddress = await token.pauser();
    const proxyBlacklisterAddress = await token.blacklister();
    const proxyAdminOwnerAddress = await proxyAdmin.owner();

    const addresses = {
      proxy: {
        address: taskArgs.proxy,
        owner: proxyOwnerAddress,
        masterMinter: proxyMasterMinterAddress,
        pauser: proxyPauserAddress,
        blacklister: proxyBlacklisterAddress
      },
      implementation: {
        address: implementationAddress
      },
      proxyAdmin: {
        address: proxyAdminAddress,
        owner: proxyAdminOwnerAddress
      }
    };

    console.log(addresses);
  });
