import { task } from "hardhat/config";
import { int } from "hardhat/internal/core/params/argumentTypes";
import { updateProxyInformation } from "../helpers/taskUtils";


task("updateProxyInformation", "Update proxy information")
  .addParam("proxy", "The address of the Proxy contract")
  .addOptionalParam("minter", "Minter of the token")
  .addOptionalParam("admin", "Admin of the token")
  .addOptionalParam("minterAllowedAmount", "Initial mint allowance amount", "1000000")
  .addOptionalParam("tag", "Tag of the token")
  .addFlag("defaultManagers", "Use default managers stored on the configuration file to set admin and minter")
  .addFlag("isSafe", "Admin and minter are on Safe")
  .addFlag("waitForConfirmations", "Wait for Safe confirmations")
  .addOptionalParam("confirmations", "The number of block confirmations to wait for", 5, int)
  .setAction(async (taskArgs, hre) => {
    const { proxy, minter, admin, minterAllowedAmount, tag, defaultManagers, isSafe, waitForConfirmations, confirmations } = taskArgs;
    await updateProxyInformation(hre, proxy, minter, admin, minterAllowedAmount, tag, defaultManagers, isSafe, waitForConfirmations, confirmations);
  });
