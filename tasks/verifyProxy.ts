import { task } from "hardhat/config";
import { verify } from "../helpers/verifier";

task("verifyProxy", "Verify a proxy contract")
  .addPositionalParam("proxy", "The address of the proxy contract")
  .setAction(async (taskArgs, hre) => {
    console.log("Verifying contracts...");
    await verify(hre, taskArgs.proxy, []);
});
