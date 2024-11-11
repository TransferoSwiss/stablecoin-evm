import { task } from "hardhat/config";

task("mint", "Mint new tokens")
  .addParam("proxy", "The address of the proxy contract")
  .addParam("to", "The address that will receive the tokens")
  .addParam("amount", "The amount of tokens to mint")
  .setAction(async (taskArgs, hre) => {
    // Get the ContractFactory and attach it to the existing contract
    let tokenProxy = await hre.ethers.getContractAt("TokenV2_1", taskArgs.proxy);
    const decimals = await tokenProxy.decimals();

    // Mint the tokens
    const tx = await tokenProxy.mint(taskArgs.to, hre.ethers.utils.parseUnits(taskArgs.amount, decimals));
    await tx.wait();

    console.log(`Minted ${taskArgs.amount} tokens to address: ${taskArgs.to}`);
});
