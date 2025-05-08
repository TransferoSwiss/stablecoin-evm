import { ContractFactory, Wallet } from "ethers";
import { HardhatRuntimeEnvironment } from "hardhat/types";
import { getProxyAdminContract } from "./contractsHelper";
import { hasPendingTransactionWithSignature, proposeTransaction } from "./safe";
import { confirmOperation, getRoleConfigurationByNetwork, RoleConfiguration } from "./utils";
import { update, updateWithSafe } from "./deployer";

export const upgradeProxy = async (
  hre: HardhatRuntimeEnvironment,
  proxy: string,
  upgradeTo: string,
  implementation: string | undefined = undefined,
  waitForConfirmations: boolean = false,
  confirmations: number = 1
): Promise<void> => {
  const [signer] = await hre.ethers.getSigners();

  const proxyAdminAddress = await hre.upgrades.erc1967.getAdminAddress(proxy);
  const proxyAdmin = await getProxyAdminContract(hre, proxyAdminAddress);
  const proxyAdminOwner = await proxyAdmin.owner();

  const isSignerOwner = proxyAdminOwner === await signer.getAddress();

  console.log(`Upgrading proxy at address ${proxy} to ${upgradeTo}`);
  let newImplementationAddress = implementation;
  if (!newImplementationAddress) {
    if (!isSignerOwner) {
      // Check if there is a pending transaction with the upgrade function signature
      const functionSignature = proxyAdmin.interface.getSighash("upgrade");
      const { hasPendingTx, pendingTxData } = await hasPendingTransactionWithSignature(hre, proxyAdminOwner, proxyAdminAddress, functionSignature);
  
      if (hasPendingTx) {
        const decodedData = proxyAdmin.interface.decodeFunctionData("upgrade", pendingTxData!);
        const pendingImplementation = decodedData[1]; // decodedData[0] is proxy address
        
        console.log(`There is a pending upgrade transaction. Using the implementation address ${pendingImplementation}`);
        newImplementationAddress = pendingImplementation;
      }
    }

    if (!newImplementationAddress) {
      const DefaultContractFactory = await hre.ethers.getContractFactory(upgradeTo) as ContractFactory;
      const newImplementation = await DefaultContractFactory.deploy();
      newImplementationAddress = newImplementation.address;
  
      console.log(`New implementation deployed at address ${newImplementationAddress}`);
    }

  } else {
    console.log(`Upgrading to existing implementation at address ${newImplementationAddress}`);
  }

  if (isSignerOwner) {
    console.log("Signer is the owner of the ProxyAdmin contract, upgrading directly");
    const upgradeTx = await proxyAdmin.upgrade(proxy, newImplementationAddress);
    await upgradeTx.wait();

    console.log(`Proxy was successfully upgraded to ${upgradeTo}`);
  } else {
    const upgradeData = proxyAdmin.interface.encodeFunctionData("upgrade", [proxy, newImplementationAddress]);

    const signerWallet = signer as unknown as Wallet;

    console.log(`Proposing upgrade transaction to ${proxyAdminOwner}`);
    await proposeTransaction(hre, proxyAdminOwner, proxyAdminAddress, upgradeData, signerWallet, waitForConfirmations, confirmations);

    if (waitForConfirmations) {
      console.log(`Proxy was successfully upgraded to ${upgradeTo}`);
    }
  }
}

export const updateProxyInformation = async (
  hre: HardhatRuntimeEnvironment,
  proxy: string,
  minter: string,
  admin: string,
  minterAllowedAmount: string,
  tag: string,
  defaultManagers: boolean,
  isSafe: boolean = false,
  waitForConfirmations: boolean = false,
  confirmations: number = 1
): Promise<void> => {
  const [signer] = await hre.ethers.getSigners();
  const signerAddr = await signer.getAddress();

  let rolesConfig = null;
  if (defaultManagers) {
    if (minter || admin) {
      console.error("Error: When using --default-managers, minter and admin are not needed");
      return;
    }
    rolesConfig = await getRoleConfigurationByNetwork(hre.network.name, tag);
  } else {
    rolesConfig = {
      minter: minter,
      admin: admin,
      isSafe: isSafe
    } as RoleConfiguration;
  }

  // Verify if the provided address is a valid Ethereum address
  if (rolesConfig.minter && !hre.ethers.utils.isAddress(rolesConfig.minter)) {
    console.error("Error: Minter is an invalid Ethereum address");
    return;
  }
  if (rolesConfig.admin && !hre.ethers.utils.isAddress(rolesConfig.admin)) {
    console.error("Error: Admin is an invalid Ethereum address");
    return;
  }

  console.log(`Updating proxy address ${proxy}`);
  console.log(`Using signer address as ${signerAddr}`);
  console.log(`Using ${rolesConfig.isSafe ? "Safe " : ""}minter address as ${rolesConfig.minter}`);
  console.log(`Using ${rolesConfig.isSafe ? "Safe " : ""}admin address as ${rolesConfig.admin}`);

  const proceed = await confirmOperation('Proceed with the update? (y/n): ');

  if (!proceed) {
    console.warn('Update aborted by the user.');
    return;
  }

  console.log('Updating contracts...');
  if (rolesConfig.isSafe) {
    const signerWallet = signer as unknown as Wallet;
    const addresses = await updateWithSafe(hre, proxy, signerWallet, rolesConfig, minterAllowedAmount, waitForConfirmations, confirmations);
    console.log(addresses);
    return;
  }
  const addresses = await update(hre, proxy, signerAddr, rolesConfig, minterAllowedAmount);
  console.log(addresses);
}

module.exports = {
  upgradeProxy, updateProxyInformation
}