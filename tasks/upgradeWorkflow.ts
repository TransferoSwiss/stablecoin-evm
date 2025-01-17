import { task } from "hardhat/config";
import { int } from "hardhat/internal/core/params/argumentTypes";
import { updateProxyInformation, upgradeProxy } from "../helpers/taskUtils";
import { verifyContract } from "../helpers/verifier";

task("upgradeWorkflow", "Upgrade a Proxy contract and update roles")
  .addParam("proxy", "The address of the proxy contract")
  .addParam("upgradeTo", "Name of the contract to upgrade proxy")
  .addOptionalParam("implementation", "Address of the implementation")
  .addOptionalParam("minter", "Minter of the token")
  .addOptionalParam("admin", "Admin of the token")
  .addOptionalParam("minterAllowedAmount", "Initial mint allowance amount", "1000000")
  .addFlag("defaultManagers", "Use default managers stored on the configuration file to set admin and minter")
  .addFlag("isSafe", "Admin and minter are on Safe")
  .addFlag("verify", "Verify contracts on explorers")
  .addFlag("waitForConfirmations", "Wait for Safe confirmations")
  .addOptionalParam("confirmations", "The number of block confirmations to wait for", 5, int)
  .setAction(async (taskArgs, hre) => {
    const { proxy, upgradeTo, implementation, minter, admin, minterAllowedAmount, defaultManagers, isSafe, verify, waitForConfirmations, confirmations } = taskArgs;
    
    const newImplementationArtifacts = await hre.artifacts.readArtifact(upgradeTo);
    
    const currentImplementation = await hre.upgrades.erc1967.getImplementationAddress(proxy);
    const currentImplementationCode = await hre.ethers.provider.getCode(currentImplementation);

    if (implementation) {
      const implementationCode = await hre.ethers.provider.getCode(implementation);
      if (implementationCode !== newImplementationArtifacts.deployedBytecode) {
        console.error("The provided implementation address does not match the expected implementation.");
        return;
      }
    }

    if (currentImplementationCode !== newImplementationArtifacts.deployedBytecode || implementation) {
      if (!implementation || implementation !== currentImplementation) {
        await upgradeProxy(hre, proxy, upgradeTo, implementation, waitForConfirmations, confirmations);
        if (verify && waitForConfirmations) {
          console.log("Verifying contracts...");
          await verifyContract(hre, proxy, []);
        }
      } else {
        console.log("The proxy already has this implementation address.");
      }
    } else {
      console.log("The proxy is already upgraded to the specified implementation version.");
    }

    await updateProxyInformation(hre, proxy, minter, admin, minterAllowedAmount, defaultManagers, isSafe, waitForConfirmations, confirmations);
  });