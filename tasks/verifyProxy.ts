import { task } from "hardhat/config";
import { verifyContract } from "../helpers/verifier";

task("verifyProxy", "Verify a proxy contract")
  .addPositionalParam("proxy", "The address of the proxy contract")
  .setAction(async (taskArgs, hre) => {
    console.log("Verifying contracts...");
    await verifyContract(hre, taskArgs.proxy, []);
});
