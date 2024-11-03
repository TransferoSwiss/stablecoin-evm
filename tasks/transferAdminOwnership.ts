import { task } from "hardhat/config";
import { getProxyAdminContract } from "../helpers/contractsHelper";

task("transferAdminOwnership", "Transfer admin ownership")
  .addParam("adminContract", "The address of the ProxyAdmin contract")
  .addParam("newOwner", "The new owner of the proxy admin contract")
  .setAction(async (taskArgs, hre) => {
    // Get the ContractFactory and attach it to the existing contract
    const proxyAdmin = await getProxyAdminContract(hre, taskArgs.adminContract);

    // Verify if the provided address is a valid Ethereum address
    if (!hre.ethers.utils.isAddress(taskArgs.newOwner)) {
      console.error("Error: NewOwner is an invalid Ethereum address");
      return;
    }

    const oldOwner = await proxyAdmin.owner();

    // Transfer Proxy admin owner
    const tx = await proxyAdmin.transferOwnership(taskArgs.newOwner);
    const receipt = await tx.wait();

    const newOwner = await proxyAdmin.owner();

    console.log(`Transaction Hash: ${receipt?.hash}`);
    console.log(`ProxyAdmin ownership transferred from ${oldOwner} to: ${newOwner}`);
});
