import { task } from "hardhat/config";
import { getSignerFromKv } from "../helpers/utils";

task("removeMinter", "Remove a minter")
  .addParam("proxy", "The address of the proxy contract")
  .addParam("minter", "The address of the new minter")
  .addFlag("kvSigner", "Use a kv secret as the deployer private key")
  .setAction(async (taskArgs, hre) => {
    // Verify if the provided address is a valid Ethereum address
    if (!hre.ethers.utils.isAddress(taskArgs.proxy)) {
      console.error("Error: Proxy is an invalid Ethereum address");
      return;
    }
    if (!hre.ethers.utils.isAddress(taskArgs.minter)) {
      console.error("Error: Minter is an invalid Ethereum address");
      return;
    }

    let tokenProxy = await hre.ethers.getContractAt("TokenV2_1", taskArgs.proxy);
    const isMinter = await tokenProxy.isMinter(taskArgs.minter);
    if (!isMinter) {
      console.error(`Error: Address ${taskArgs.minter} is not a minter`);
      return;
    }

    const tokenSymbol = await tokenProxy.symbol();

    let [signer] = await hre.ethers.getSigners();
    if (taskArgs.kvSigner) {
      signer = await getSignerFromKv(hre, tokenSymbol);
    }

    const signerAddr = await signer.getAddress();
    
    tokenProxy = tokenProxy.connect(signer);
    
    const proxyMasterMinterAddress = await tokenProxy.masterMinter();
    if (proxyMasterMinterAddress != signerAddr) {
      console.error("Error: Signer is not the master minter, it cannot configure a new minter");
      return;
    }

    const configureMinterTx = await tokenProxy.removeMinter(taskArgs.minter);
    await configureMinterTx.wait();

    console.log(`Minter ${taskArgs.minter} was removed`);
  });
