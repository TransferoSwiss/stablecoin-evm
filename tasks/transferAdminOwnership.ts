import { task } from "hardhat/config";

task("transferAdminOwnership", "Transfer admin ownership")
  .addParam("adminContract", "The address of the ProxyAdmin contract")
  .addParam("newOwner", "The new owner of the proxy admin contract")
  .setAction(async (taskArgs, hre) => {
    // Get the ContractFactory and attach it to the existing contract
    const ProxyAdminFactory = await hre.ethers.getContractFactory("ProxyAdmin");
    const proxyAdmin = ProxyAdminFactory.attach(taskArgs.adminContract);

    const oldOwner = await proxyAdmin.owner();

    // Transfer Proxy admin owner
    const tx = await proxyAdmin.transferOwnership(taskArgs.newOwner);
    const receipt = await tx.wait();

    const newOwner = await proxyAdmin.owner();
    
    console.log(`Transaction Hash: ${receipt.transactionHash}`);
    console.log(`ProxyAdmin ownership transferred from ${oldOwner} to: ${newOwner}`);
});
