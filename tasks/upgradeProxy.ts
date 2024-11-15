import { task } from "hardhat/config";
import { int } from "hardhat/internal/core/params/argumentTypes";
import { upgradeProxy } from "../helpers/taskUtils";

task("upgradeProxy", "Upgrade a Proxy contract")
  .addParam("proxy", "The address of the proxy contract")
  .addParam("upgradeTo", "Name of the contract to upgrade proxy")
  .addFlag("waitForConfirmations", "Wait for Safe confirmations")
  .addOptionalParam("confirmations", "The number of block confirmations to wait for", 5, int)
  .setAction(async (taskArgs, hre) => {
    const { proxy, upgradeTo, waitForConfirmations, confirmations } = taskArgs;
    await upgradeProxy(hre, proxy, upgradeTo, waitForConfirmations, confirmations);
  });