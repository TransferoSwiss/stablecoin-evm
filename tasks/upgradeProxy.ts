import { task } from "hardhat/config";
import { int } from "hardhat/internal/core/params/argumentTypes";
import { upgradeProxy } from "../helpers/taskUtils";

task("upgradeProxy", "Upgrade a Proxy contract")
  .addParam("proxy", "The address of the proxy contract")
  .addParam("upgradeTo", "Name of the contract to upgrade proxy")
  .addOptionalParam("implementation", "Address of the implementation")
  .addFlag("waitForConfirmations", "Wait for Safe confirmations")
  .addOptionalParam("confirmations", "The number of block confirmations to wait for", 5, int)
  .setAction(async (taskArgs, hre) => {
    const { proxy, upgradeTo, implementation, waitForConfirmations, confirmations } = taskArgs;

    if (implementation) {
      const implementationCode = await hre.ethers.provider.getCode(implementation);
      const newImplementationArtifacts = await hre.artifacts.readArtifact(upgradeTo);
      
      if (implementationCode !== newImplementationArtifacts.deployedBytecode) {
        console.error("The provided implementation address does not match the expected implementation.");
        return;
      }
    }

    await upgradeProxy(hre, proxy, upgradeTo, implementation, waitForConfirmations, confirmations);
  });