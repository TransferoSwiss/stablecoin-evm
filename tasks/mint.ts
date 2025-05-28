import { task } from "hardhat/config";
import { confirmOperation, getRoleConfigurationByNetwork } from "../helpers/utils";
import { proposeTransaction } from "../helpers/safe";
import { Wallet } from "ethers";
import { int } from "hardhat/internal/core/params/argumentTypes";

task("mint", "Mint new tokens")
  .addParam("proxy", "The address of the proxy contract")
  .addParam("to", "The address that will receive the tokens")
  .addParam("amount", "The amount of tokens to mint")
  .addOptionalParam("tag", "Tag of the token")
  .addFlag("waitForConfirmations", "Wait for Safe confirmations")
  .addOptionalParam("confirmations", "The number of block confirmations to wait for", 5, int)
  .addFlag("defaultManagers", "Use default managers stored on the configuration file to set admin and minter")
  .addFlag("replacePendingTx", "Replace pending transaction with the same data")
  .setAction(async (taskArgs, hre) => {
    const { proxy, to, amount, tag, defaultManagers, waitForConfirmations, confirmations, replacePendingTx } = taskArgs;
    let tokenProxy = await hre.ethers.getContractAt("TokenV2_1", proxy);
    const decimals = await tokenProxy.decimals();

    let rolesConfig = null;
    if (defaultManagers) {
      rolesConfig = await getRoleConfigurationByNetwork(hre.network.name, tag);
      if (rolesConfig.minter && !hre.ethers.utils.isAddress(rolesConfig.minter)) {
        console.error("Error: Minter is an invalid Ethereum address");
        return;
      }
    }

    const [signer] = await hre.ethers.getSigners();
    const signerAddr = await signer.getAddress();
    
    console.log(`Using signer address as ${signerAddr}`);
    console.log(`Minting ${amount} tokens to address: ${to}`);
    if (rolesConfig) {
      console.log(`Using ${rolesConfig.isSafe ? "Safe " : ""}minter address as ${rolesConfig.minter}`);
    }
    
    const proceed = await confirmOperation('Proceed with the mint? (y/n): ');
    
    if (!proceed) {
      console.warn('Mint aborted by the user.');
      return;
    }
    
    const parsedAmount = hre.ethers.utils.parseUnits(amount, decimals);
    
    // Get the minter address to check allowance
    const minterAddress = rolesConfig?.minter ?? signerAddr;
    const currentAllowance = await tokenProxy.minterAllowance(minterAddress);
    
    console.log(`Current minter allowance: ${hre.ethers.utils.formatUnits(currentAllowance, decimals)}`);
    console.log(`Amount to mint: ${amount}`);
    
    // Check if allowance is sufficient
    if (currentAllowance.lt(parsedAmount)) {
      console.log(`Insufficient allowance. Setting allowance to exact mint amount: ${amount}`);
      
      if (!rolesConfig?.isSafe) {
        // Increase allowance directly
        console.log("Setting minter allowance...");
        const setAllowanceTx = await tokenProxy.addMinter(minterAddress, parsedAmount);
        await setAllowanceTx.wait();
        console.log("Allowance set successfully");
        
        // Mint the tokens
        const tx = await tokenProxy.mint(to, parsedAmount);
        await tx.wait();
        
        console.log(`Minted ${amount} tokens to address: ${to}`);
      } else {
        // Propose allowance increase transaction
        console.log("Proposing allowance increase transaction...");
        const addMinterData = tokenProxy.interface.encodeFunctionData("addMinter", [rolesConfig.minter, parsedAmount]);
        await proposeTransaction(hre, rolesConfig.minter, proxy, addMinterData, signer as unknown as Wallet, waitForConfirmations, confirmations, replacePendingTx);
        
        // Propose mint transaction
        console.log("Proposing mint transaction...");
        const mintData = tokenProxy.interface.encodeFunctionData("mint", [to, parsedAmount]);
        await proposeTransaction(hre, rolesConfig.minter, proxy, mintData, signer as unknown as Wallet, waitForConfirmations, confirmations);
      }
    } else if (!rolesConfig?.isSafe) {
      // Mint the tokens (allowance is sufficient)
      const tx = await tokenProxy.mint(to, parsedAmount);
      await tx.wait();
      
      console.log(`Minted ${amount} tokens to address: ${to}`);
    } else {
      const mintData = tokenProxy.interface.encodeFunctionData("mint", [to, parsedAmount]);
      await proposeTransaction(hre, rolesConfig.minter, proxy, mintData, signer as unknown as Wallet, waitForConfirmations, confirmations, replacePendingTx);
    }
  }
);
