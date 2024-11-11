import { task } from "hardhat/config";
import { getProxyAdminContract } from "../helpers/contractsHelper";
import { proposeTransaction } from "../helpers/safe";
import { ContractFactory, Wallet } from "ethers";

task("upgradeProxy", "Upgrade a Proxy contract")
  .addParam("proxy", "The address of the proxy contract")
  .addParam("upgradeTo", "Name of the contract to upgrade proxy")
  .addFlag("waitForConfirmations", "Wait for Safe confirmations")
  .setAction(async (taskArgs, hre) => {
    const { proxy, upgradeTo, waitForConfirmations } = taskArgs;

    const [signer] = await hre.ethers.getSigners();

    const proxyAdminAddress = await hre.upgrades.erc1967.getAdminAddress(proxy);

    const DefaultContractFactory = await hre.ethers.getContractFactory(upgradeTo) as ContractFactory;
    const newImplementation = await DefaultContractFactory.deploy();

    const proxyAdmin = await getProxyAdminContract(hre, proxyAdminAddress);

    const proxyOwner = await proxyAdmin.owner();

    const upgradeData = proxyAdmin.interface.encodeFunctionData("upgrade", [proxy, newImplementation.address]);

    const signerWallet = signer as unknown as Wallet;
    const hashes = await proposeTransaction(hre, proxyOwner, proxyAdminAddress, upgradeData, signerWallet, waitForConfirmations);
    
    if (hashes.txHash && waitForConfirmations) {
      await hre.ethers.provider.waitForTransaction(hashes.txHash, 5);
      console.log("Confirmed");
    }

  });