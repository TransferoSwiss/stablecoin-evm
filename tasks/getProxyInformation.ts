import { task } from "hardhat/config";
import { getProxyAdminContract } from "../helpers/contractsHelper";
import '@openzeppelin/hardhat-upgrades';

task("getProxyInformation", "Get proxy information")
  .addPositionalParam("proxy", "The address of the proxy contract")
  .setAction(async (taskArgs, hre) => {
    const proxyAdminAddress = await hre.upgrades.erc1967.getAdminAddress(taskArgs.proxy);
    const implementationAddress = await hre.upgrades.erc1967.getImplementationAddress(taskArgs.proxy);

    let version = "2.1";
    const implementationCode = await hre.ethers.provider.getCode(implementationAddress);
    const v2_1Artifacts = await hre.artifacts.readArtifact("TokenV2_1");
    if (implementationCode !== v2_1Artifacts.deployedBytecode) {
      version = "2.0";
    }

    var contractName = version === "2.1" ? "TokenV2_1" : "TokenV2";
    const token = await hre.ethers.getContractAt(contractName, taskArgs.proxy);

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
        address: implementationAddress,
        version: version
      },
      proxyAdmin: {
        address: proxyAdminAddress,
        owner: proxyAdminOwnerAddress
      }
    };

    console.log(addresses);
  });
