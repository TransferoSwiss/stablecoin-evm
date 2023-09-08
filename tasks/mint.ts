import { task  } from "hardhat/config";

task("mint", "Mint new tokens")
  .addParam("contract", "The address of the ERC20 contract")
  .addParam("to", "The address that will receive the tokens")
  .addParam("amount", "The amount of tokens to mint")
  .setAction(async (taskArgs, hre) => {
    // Get the ContractFactory and attach it to the existing contract
    const contract = await hre.ethers.getContractFactory("Token");
    const token = await contract.attach(taskArgs.contract);

    // Mint the tokens
    const tx = await token.mint(taskArgs.to, hre.ethers.utils.parseUnits(taskArgs.amount, 18));
    await tx.wait();

    console.log(`Minted ${taskArgs.amount} tokens to address: ${taskArgs.to}`);
});
