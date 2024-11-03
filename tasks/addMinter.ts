import { task } from "hardhat/config";
import { getSignerFromKv } from "../helpers/utils";

task("addMinter", "Configure a new minter")
  .addParam("proxy", "The address of the proxy contract")
  .addParam("minter", "The address of the new minter")
  .addParam("minterAllowedAmount", "The minter allowance amount")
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

    const decimals = await tokenProxy.decimals();
    const minterAllowedAmountParsed = hre.ethers.utils.parseUnits(taskArgs.minterAllowedAmount, decimals);
    const configureMinterTx = await tokenProxy.addMinter(taskArgs.minter, minterAllowedAmountParsed);
    await configureMinterTx.wait();

    console.log(`New minter ${taskArgs.minter} was added`);
  });
