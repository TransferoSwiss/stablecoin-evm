import { task } from "hardhat/config";
import { int } from "hardhat/internal/core/params/argumentTypes";
import { maybeUpgradeProxy, updateProxyInformation } from "../helpers/taskUtils";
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

    const result = await maybeUpgradeProxy(
      hre,
      proxy,
      upgradeTo,
      implementation,
      waitForConfirmations,
      confirmations
    );

    if (result === "invalid") {
      return;
    }

    if (verify) {
      if (result === "upgraded") {
        console.log("Verifying contracts...");
        await verifyContract(hre, proxy, []);
      } else if (result === "pending") {
        console.log("Upgrade transaction is pending execution; skipping verification until it completes.");
      }
    }

    await updateProxyInformation(hre, proxy, minter, admin, minterAllowedAmount, defaultManagers, isSafe, waitForConfirmations, confirmations);
  });
