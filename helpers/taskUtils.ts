import { ContractFactory, Wallet } from "ethers";
import { HardhatRuntimeEnvironment } from "hardhat/types";
import { getProxyAdminContract } from "./contractsHelper";
import { hasPendingTransactionWithSignature, proposeTransaction } from "./safe";
import { confirmOperation, getRoleConfigurationByNetwork, RoleConfiguration } from "./utils";
import { update, updateWithSafe } from "./deployer";

const TOKEN_V2_2_CONTRACT_NAME = "TokenV2_2";

const needsTokenV22Initialization = async (
  hre: HardhatRuntimeEnvironment,
  proxy: string,
  owner: string,
  initCalldata: string
): Promise<boolean> => {
  try {
    await hre.ethers.provider.call({
      to: proxy,
      from: owner,
      data: initCalldata
    });
    return true;
  } catch (error) {
    return false;
  }
};

export const upgradeProxy = async (
  hre: HardhatRuntimeEnvironment,
  proxy: string,
  upgradeTo: string,
  implementation: string | undefined = undefined,
  waitForConfirmations: boolean = false,
  confirmations: number = 1
): Promise<"executed" | "proposed"> => {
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
      await newImplementation.deployed();
      newImplementationAddress = newImplementation.address;

      console.log(`New implementation deployed at address ${newImplementationAddress}`);
    }

  } else {
    console.log(`Upgrading to existing implementation at address ${newImplementationAddress}`);
  }

  let executionState: "executed" | "proposed";

  if (isSignerOwner) {
    console.log("Signer is the owner of the ProxyAdmin contract, upgrading directly");
    const upgradeTx = await proxyAdmin.upgrade(proxy, newImplementationAddress);
    await upgradeTx.wait();

    console.log(`Proxy was successfully upgraded to ${upgradeTo}`);
    executionState = "executed";
  } else {
    const upgradeData = proxyAdmin.interface.encodeFunctionData("upgrade", [proxy, newImplementationAddress]);

    const signerWallet = signer as unknown as Wallet;

    console.log(`Proposing upgrade transaction to ${proxyAdminOwner}`);
    await proposeTransaction(hre, proxyAdminOwner, proxyAdminAddress, upgradeData, signerWallet, waitForConfirmations, confirmations);

    if (waitForConfirmations) {
      console.log(`Proxy was successfully upgraded to ${upgradeTo}`);
      executionState = "executed";
    } else {
      executionState = "proposed";
    }
  }

  if (executionState === "executed" && upgradeTo === TOKEN_V2_2_CONTRACT_NAME) {
    await initializeTokenV2_2(hre, proxy, waitForConfirmations, confirmations);
  }
  return executionState;
}

export async function initializeTokenV2_2(
  hre: HardhatRuntimeEnvironment,
  proxy: string,
  waitForConfirmations: boolean = false,
  confirmations: number = 1
): Promise<void> {
  const token = await hre.ethers.getContractAt(TOKEN_V2_2_CONTRACT_NAME, proxy);
  const ownerAddress = await token.owner();
  const initCalldata = token.interface.encodeFunctionData("initializeV2_2");

  let shouldInitialize: boolean;
  try {
    shouldInitialize = await needsTokenV22Initialization(
      hre,
      proxy,
      ownerAddress,
      initCalldata
    );
  } catch (error) {
    console.error("Failed to evaluate TokenV2_2 initializer state:", error);
    throw error;
  }

  if (!shouldInitialize) {
    console.log("TokenV2_2 initializer already executed, skipping");
    return;
  }

  const [signer] = await hre.ethers.getSigners();
  const signerAddress = await signer.getAddress();

  if (signerAddress === ownerAddress) {
    try {
      console.log("Calling initializeV2_2 as contract owner");
      const tokenWithInitializer = token as any;
      const tx = await tokenWithInitializer.initializeV2_2();
      await tx.wait();
      console.log("TokenV2_2 initialized successfully");
      return;
    } catch (error) {
      if (!(await needsTokenV22Initialization(hre, proxy, ownerAddress, initCalldata))) {
        console.log("TokenV2_2 initializer already executed, skipping");
        return;
      }
      throw error;
    }
  }

  const ownerCode = await hre.ethers.provider.getCode(ownerAddress);
  const isContractOwner = ownerCode && ownerCode !== "0x";

  if (!isContractOwner) {
    console.warn(
      `Signer ${signerAddress} is not the owner (${ownerAddress}), and the owner is not a contract. ` +
      "Please execute initializeV2_2() from the owner account."
    );
    return;
  }

  const signerWallet = signer as unknown as Wallet;
  const functionSignature = token.interface.getSighash("initializeV2_2");
  const { hasPendingTx } = await hasPendingTransactionWithSignature(
    hre,
    ownerAddress,
    proxy,
    functionSignature
  );

  if (hasPendingTx) {
    console.log("A Safe transaction for initializeV2_2 is already pending, skipping proposal");
    return;
  }

  console.log(`Proposing initializeV2_2 transaction to owner contract ${ownerAddress}`);
  await proposeTransaction(
    hre,
    ownerAddress,
    proxy,
    initCalldata,
    signerWallet,
    waitForConfirmations,
    confirmations
  );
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

export type ProxyUpgradeResult = "upgraded" | "pending" | "skipped" | "invalid";

export const maybeUpgradeProxy = async (
  hre: HardhatRuntimeEnvironment,
  proxy: string,
  upgradeTo: string,
  implementation: string | undefined,
  waitForConfirmations: boolean,
  confirmations: number
): Promise<ProxyUpgradeResult> => {
  const newImplementationArtifacts = await hre.artifacts.readArtifact(upgradeTo);

  const currentImplementation = await hre.upgrades.erc1967.getImplementationAddress(proxy);
  const currentImplementationCode = await hre.ethers.provider.getCode(currentImplementation);

  if (implementation) {
    const implementationCode = await hre.ethers.provider.getCode(implementation);
    if (implementationCode !== newImplementationArtifacts.deployedBytecode) {
      console.error("The provided implementation address does not match the expected implementation.");
      return "invalid";
    }
  }

  const requiresUpgrade = currentImplementationCode !== newImplementationArtifacts.deployedBytecode || implementation;

  if (!requiresUpgrade) {
    console.log("The proxy is already upgraded to the specified implementation version.");
    return "skipped";
  }

  if (implementation && implementation === currentImplementation) {
    console.log("The proxy already has this implementation address.");
    return "skipped";
  }

  const executionState = await upgradeProxy(hre, proxy, upgradeTo, implementation, waitForConfirmations, confirmations);
  return executionState === "executed" ? "upgraded" : "pending";
};

module.exports = {
  upgradeProxy,
  updateProxyInformation,
  initializeTokenV2_2,
  maybeUpgradeProxy
}
