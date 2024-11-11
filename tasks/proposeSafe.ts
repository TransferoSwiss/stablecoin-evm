import { task } from "hardhat/config";
import { proposeTransaction } from "../helpers/safe";
import { Wallet } from "ethers";

task("proposeSafe", "Propose a call transaction to a Safe wallet")
  .addParam("safeAddress", "The address of the Safe wallet")
  .addParam("contractAddress", "The address of the contract to interact with")
  .addParam("contractName", "The name of the contract")
  .addParam("functionName", "The name of the function to call")
  .addOptionalParam("functionParams", "The parameters to pass to the function, as a JSON array", "[]")
  .addFlag("waitForConfirmations", "Wait for Safe confirmations")
  .setAction(async (taskArgs, hre) => {
    const { safeAddress, contractAddress, contractName, functionName, functionParams, waitForConfirmations } = taskArgs;

    const [signer] = await hre.ethers.getSigners();

    const contract = await hre.ethers.getContractAt(contractName, contractAddress);
    const params = JSON.parse(functionParams);
    const functionData = contract.interface.encodeFunctionData(functionName, params);
    
    const signerWallet = signer as unknown as Wallet;
    const hashes = await proposeTransaction(hre, safeAddress, contractAddress, functionData, signerWallet, waitForConfirmations);

    if (hashes.txHash && waitForConfirmations) {
      await hre.ethers.provider.waitForTransaction(hashes.txHash, 20);
      console.log("Confirmed");
    }
  });