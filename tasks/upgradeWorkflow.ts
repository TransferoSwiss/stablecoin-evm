import { task } from "hardhat/config";
import { int } from "hardhat/internal/core/params/argumentTypes";
import { updateProxyInformation, upgradeProxy } from "../helpers/taskUtils";
import { verifyContract } from "../helpers/verifier";

task("upgradeWorkflow", "Upgrade a Proxy contract and update roles")
  .addParam("proxy", "The address of the proxy contract")
  .addParam("upgradeTo", "Name of the contract to upgrade proxy")
  .addOptionalParam("minter", "Minter of the token")
  .addOptionalParam("admin", "Admin of the token")
  .addOptionalParam("minterAllowedAmount", "Initial mint allowance amount", "1000000")
  .addFlag("defaultManagers", "Use default managers stored on the configuration file to set admin and minter")
  .addFlag("verify", "Verify contracts on explorers")
  .addOptionalParam("confirmations", "The number of block confirmations to wait for", 5, int)
  .setAction(async (taskArgs, hre) => {
    const { proxy, upgradeTo, minter, admin, minterAllowedAmount, defaultManagers, verify, confirmations } = taskArgs;
    
    const newImplementationArtifacts = await hre.artifacts.readArtifact(upgradeTo);
    
    const currentImplementation = hre.upgrades.erc1967.getImplementationAddress(proxy);
    const currentImplementationCode = await hre.ethers.provider.getCode(currentImplementation);

    if (currentImplementationCode !== newImplementationArtifacts.deployedBytecode) {
      await upgradeProxy(hre, proxy, upgradeTo, true, confirmations);
      if (verify) {
        console.log("Verifying contracts...");
        await verifyContract(hre, proxy, []);
      }
    } else {
      console.log("The proxy is already upgraded to the specified implementation.");
    }
    await updateProxyInformation(hre, proxy, minter, admin, minterAllowedAmount, defaultManagers, confirmations);
  });