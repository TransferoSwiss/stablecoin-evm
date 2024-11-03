import { task } from "hardhat/config";
import '@openzeppelin/hardhat-upgrades';

task("getSignerAddress", "Get signer address")
  .setAction(async (taskArgs, hre) => {
    let [signer] = await hre.ethers.getSigners();
    console.log(await signer.getAddress());
  });
