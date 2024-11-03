import { task } from "hardhat/config";
import { getSignerFromKv } from "../helpers/utils";

task("mint", "Mint new tokens")
  .addParam("proxy", "The address of the proxy contract")
  .addParam("to", "The address that will receive the tokens")
  .addParam("amount", "The amount of tokens to mint")
  .addFlag("kvSigner", "Use a kv secret as the deployer private key")
  .setAction(async (taskArgs, hre) => {
    // Get the ContractFactory and attach it to the existing contract
    let tokenProxy = await hre.ethers.getContractAt("TokenV2_1", taskArgs.proxy);
    const tokenSymbol = await tokenProxy.symbol();

    let [signer] = await hre.ethers.getSigners();
    if (taskArgs.kvSigner) {
      signer = await getSignerFromKv(hre, tokenSymbol);
    }
    tokenProxy = tokenProxy.connect(signer);

    const decimals = await tokenProxy.decimals();

    // Mint the tokens
    const tx = await tokenProxy.mint(taskArgs.to, hre.ethers.utils.parseUnits(taskArgs.amount, decimals));
    await tx.wait();

    console.log(`Minted ${taskArgs.amount} tokens to address: ${taskArgs.to}`);
});
