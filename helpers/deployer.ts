import { HardhatRuntimeEnvironment } from "hardhat/types";
import "@openzeppelin/hardhat-upgrades";
import { getImplementationVersion, getProxyAdminContract } from "./contractsHelper";
import { RoleConfiguration } from "./utils";
import { Wallet } from "ethers";
import { proposeTransaction } from "./safe";
import { TokenV2_2 } from "../src/types/contracts/TokenV2_2";

const TOKEN_V2_2_CONTRACT_NAME = "TokenV2_2";

export const deploy = async (
    hre: HardhatRuntimeEnvironment,
    name: string,
    symbol: string,
    currency: string,
    decimals: number,
    rolesConfig: RoleConfiguration,
    initialMintAmount: string,
    deployerAddr: string,
    implementationName: "TokenV2_1" | "TokenV2_2" = "TokenV2_2"
) => {

    const { minter, admin } = rolesConfig;

    // Initialize the contract with master minter being the deployer because we need to be 
    // able to call configureMinter before updating the master minter to the designated address
    const masterMinter = deployerAddr;
    const pauser = minter;
    const blacklister = minter;

    // Initialize the contract with owner being the deployer because we need to be 
    // able to call updateMasterMinter before updating the owner to the designated address
    const owner = deployerAddr;

    const constructorArguments = [name, symbol, currency, decimals, masterMinter, pauser, blacklister, owner];

    // Deploying our smart contracts
    let TokenFactory = await hre.ethers.getContractFactory(implementationName);

    const deployedProxy = await hre.upgrades.deployProxy(
        TokenFactory,
        constructorArguments,
        { initializer: 'initialize' }
    );
    await deployedProxy.deployTransaction.wait(2);

    const tokenProxy = await hre.ethers.getContractAt(implementationName, deployedProxy.address);

    const proxyAddress = tokenProxy.address;

    if (implementationName === TOKEN_V2_2_CONTRACT_NAME) {
        const initializeData = tokenProxy.interface.encodeFunctionData("initializeV2_2");
        console.log("Initializing TokenV2_2...");
        const tokenProxyWithInitializer = tokenProxy as TokenV2_2;
        try {
            const initTx = await tokenProxyWithInitializer.initializeV2_2();
            await initTx.wait();
            console.log("TokenV2_2 initialized successfully");
        } catch (error) {
            console.error("TokenV2_2 initialization failed. Calldata:", initializeData);
            throw error;
        }
    }

    if (minter != masterMinter) {
        console.log(`Configuring minter to ${minter}`);
        const initialMintAmountParsed = hre.ethers.utils.parseUnits(initialMintAmount, decimals);
        const configureMinterTx = await tokenProxy.addMinter(minter, initialMintAmountParsed);
        await configureMinterTx.wait();

        console.log(`Updating master minter to ${minter}`);
        const masterMinterTx = await tokenProxy.updateMasterMinter(minter);
        await masterMinterTx.wait();
    }
    else {
        console.log("Master minter is already correct");
    }

    let implementationAddress = null;
    while (true) {
        try {
            implementationAddress = await hre.upgrades.erc1967.getImplementationAddress(proxyAddress);
            break;
        } catch (error) {
            console.warn(`Warning: Unable to get implementation address, trying again...`);
            await new Promise(f => setTimeout(f, 5000));
        }
    }

    // Transfer Proxy Ownership
    if (owner != admin) {
        console.log(`Transferring Proxy ownership to ${admin}`);
        const transferOwnershipTx = await tokenProxy.transferOwnership(admin);
        await transferOwnershipTx.wait();
    }
    else {
        console.log("Proxy owner is already correct");
    }

    // Transfer ProxyAdmin Ownership
    const proxyAdminAddress = await hre.upgrades.erc1967.getAdminAddress(proxyAddress);
    const proxyAdmin = await getProxyAdminContract(hre, proxyAdminAddress);

    const initialProxyAdminOwner = await proxyAdmin.owner();

    if (initialProxyAdminOwner == admin) {
        console.log("ProxyAdmin owner is already correct");
    }
    else if (initialProxyAdminOwner != deployerAddr) {
        console.log("Deployer is not the owner of ProxyAdmin and is not able to change ownership");
    }
    else {
        console.log(`Transferring ProxyAdmin ownership to ${admin}`);
        const transferAdminOwnershipTx = await proxyAdmin.transferOwnership(admin);
        await transferAdminOwnershipTx.wait();
    }

    const proxyMasterMinterAddress = await tokenProxy.masterMinter();
    const proxyOwnerAddress = await tokenProxy.owner();
    const proxyPauserAddress = await tokenProxy.pauser();
    const proxyBlacklisterAddress = await tokenProxy.blacklister();
    const proxyAdminOwnerAddress = await proxyAdmin.owner();
    const implementationVersion = await getImplementationVersion(hre, implementationAddress);

    return {
        proxy: {
            address: proxyAddress,
            owner: proxyOwnerAddress,
            masterMinter: proxyMasterMinterAddress,
            pauser: proxyPauserAddress,
            blacklister: proxyBlacklisterAddress
        },
        implementation: {
            address: implementationAddress,
            version: implementationVersion
        },
        proxyAdmin: {
            address: proxyAdminAddress,
            owner: proxyAdminOwnerAddress
        }
    }
}

export const update = async (hre: HardhatRuntimeEnvironment, proxyAddress: string, signerAddr: string,
    rolesConfig: RoleConfiguration, initialMintAmount?: string) => {
    const { minter, admin, isSafe } = rolesConfig;

    const tokenProxy = await hre.ethers.getContractAt("TokenV2_1", proxyAddress);

    const initialOwnerAddress = await tokenProxy.owner();
    if (signerAddr != initialOwnerAddress) {
        throw Error("Signer is not the current owner and is not able to transfer ownership");
    }

    // Configure minter, pauser and blacklister
    if (minter) {
        const initialPauser = await tokenProxy.pauser();
        if (initialPauser == minter) {
            console.log("Pauser is already correct");
        }
        else {
            console.log(`Updating pauser to ${minter}`);
            const pauserTx = await tokenProxy.updatePauser(minter);
            await pauserTx.wait();
        }

        const initialBlacklister = await tokenProxy.blacklister();
        if (initialBlacklister == minter) {
            console.log("Blacklister is already correct");
        }
        else {
            console.log(`Updating blacklister to ${minter}`);
            const blacklisterTx = await tokenProxy.updateBlacklister(minter);
            await blacklisterTx.wait();
        }

        const initialMasterMinterAddress = await tokenProxy.masterMinter();
        if (initialMasterMinterAddress != signerAddr) {
            console.log("Signer is not the current master minter and is not able to change it");
        }
        else if (minter != initialMasterMinterAddress && initialMintAmount) {
            const decimals = await tokenProxy.decimals();
            const initialMintAmountParsed = hre.ethers.utils.parseUnits(initialMintAmount, decimals);

            const isPreviousMasterMinter = await tokenProxy.isMinter(initialMasterMinterAddress);
            if (isPreviousMasterMinter) {
                console.log("Removing previous master minter from minters", initialMasterMinterAddress);
                const removeMinterTx = await tokenProxy.removeMinter(initialMasterMinterAddress);
                await removeMinterTx.wait();
            }

            console.log(`Configuring minter to ${minter} with mint allowance to ${initialMintAmount}`);
            const configureMinterTx = await tokenProxy.addMinter(minter, initialMintAmountParsed);
            await configureMinterTx.wait();

            console.log(`Updating master minter to ${minter}`);
            const masterMinterTx = await tokenProxy.updateMasterMinter(minter);
            await masterMinterTx.wait();
        }
        else {
            console.log("Master minter is already correct");
        }
    }


    // Transfer Proxy Ownership
    if (admin) {
        if (initialOwnerAddress == admin) {
            console.log("Owner is already correct");
        }
        else {
            console.log(`Transferring Proxy ownership to ${admin}`);
            const transferOwnershipTx = await tokenProxy.transferOwnership(admin);
            await transferOwnershipTx.wait();
        }
    }

    const proxyAdminAddress = await hre.upgrades.erc1967.getAdminAddress(proxyAddress);

    const proxyAdmin = await getProxyAdminContract(hre, proxyAdminAddress);

    // Transfer ProxyAdmin Ownership
    if (admin) {
        const initialProxyAdminOwner = await proxyAdmin.owner();

        if (initialProxyAdminOwner == admin) {
            console.log("ProxyAdmin owner is already correct");
        }
        else if (initialProxyAdminOwner != signerAddr) {
            console.log("Signer is not the owner of ProxyAdmin and is not able to change ownership");
        }
        else {
            console.log(`Transferring ProxyAdmin ownership to ${admin}`);
            const transferAdminOwnershipTx = await proxyAdmin.transferOwnership(admin);
            await transferAdminOwnershipTx.wait();
        }
    }

    const implementationAddress = await hre.upgrades.erc1967.getImplementationAddress(proxyAddress);

    const proxyMasterMinterAddress = await tokenProxy.masterMinter();
    const proxyOwnerAddress = await tokenProxy.owner();
    const proxyPauserAddress = await tokenProxy.pauser();
    const proxyBlacklisterAddress = await tokenProxy.blacklister();
    const proxyAdminOwnerAddress = await proxyAdmin.owner();

    const version = await getImplementationVersion(hre, implementationAddress);

    return {
        proxy: {
            address: proxyAddress,
            owner: proxyOwnerAddress,
            masterMinter: proxyMasterMinterAddress,
            pauser: proxyPauserAddress,
            blacklister: proxyBlacklisterAddress
        },
        implementation: {
            address: implementationAddress,
            version: version
        },
        proxyAdmin: {
            address: proxyAdminAddress,
            owner: proxyAdminOwnerAddress
        }
    }
}

export const updateWithSafe = async (
    hre: HardhatRuntimeEnvironment,
    proxyAddress: string,
    signerWallet: Wallet,
    rolesConfig: RoleConfiguration,
    initialMintAmount?: string,
    waitForConfirmations: boolean = false,
    confirmations: number = 5
) => {
    const { minter, admin } = rolesConfig;

    const signerAddr = await signerWallet.getAddress();

    const tokenProxy = await hre.ethers.getContractAt("TokenV2_1", proxyAddress);

    const proxyOwnerAddress = await tokenProxy.owner();
    if (admin != proxyOwnerAddress) {
        console.log(`Transferring Proxy ownership to ${admin}`);
        const transferOwnershipData = tokenProxy.interface.encodeFunctionData("transferOwnership", [admin]);
        await proposeTransaction(hre, proxyOwnerAddress, proxyAddress, transferOwnershipData, signerWallet, waitForConfirmations, confirmations);
    }
    if (!minter) {
        throw Error("Minter is required");
    }

    // Configure minter, pauser and blacklister
    const initialPauser = await tokenProxy.pauser();
    if (initialPauser == minter) {
        console.log("Pauser is already correct");
    }
    else {
        console.log(`Updating pauser to ${minter}`);
        const updatePauserData = tokenProxy.interface.encodeFunctionData("updatePauser", [minter]);
        await proposeTransaction(hre, admin, proxyAddress, updatePauserData, signerWallet, waitForConfirmations, confirmations);
    }

    const initialBlacklister = await tokenProxy.blacklister();
    if (initialBlacklister == minter) {
        console.log("Blacklister is already correct");
    }
    else {
        console.log(`Updating blacklister to ${minter}`);
        const updateBlacklisterData = tokenProxy.interface.encodeFunctionData("updateBlacklister", [minter]);
        await proposeTransaction(hre, admin, proxyAddress, updateBlacklisterData, signerWallet, waitForConfirmations, confirmations);
    }

    const masterMinterAddress = await tokenProxy.masterMinter();

    if (minter != masterMinterAddress) {
        const isPreviousMasterMinter = await tokenProxy.isMinter(masterMinterAddress);

        console.log("Updating master minter to", minter);
        if (admin == signerAddr) {
            const masterMinterTx = await tokenProxy.updateMasterMinter(minter);
            await masterMinterTx.wait();
        } else {
            const updateMasterMinterData = tokenProxy.interface.encodeFunctionData("updateMasterMinter", [minter]);
            await proposeTransaction(hre, admin, proxyAddress, updateMasterMinterData, signerWallet, waitForConfirmations, confirmations);
        }

        if (isPreviousMasterMinter) {
            console.log("Removing previous master minter", masterMinterAddress);
            const removeMinterData = tokenProxy.interface.encodeFunctionData("removeMinter", [masterMinterAddress]);
            await proposeTransaction(hre, minter, proxyAddress, removeMinterData, signerWallet, waitForConfirmations, confirmations);
        }

        const isMinter = await tokenProxy.isMinter(minter);
        if (!isMinter && initialMintAmount) {
            const decimals = await tokenProxy.decimals();
            const initialMintAmountParsed = hre.ethers.utils.parseUnits(initialMintAmount, decimals);

            console.log(`Configuring minter to ${minter} with mint allowance to ${initialMintAmount}`);
            const addMinterData = tokenProxy.interface.encodeFunctionData("addMinter", [minter, initialMintAmountParsed]);
            await proposeTransaction(hre, minter, proxyAddress, addMinterData, signerWallet, waitForConfirmations, confirmations);
        }
    }
    else {
        console.log("Master minter is already correct");
    }

    const proxyAdminAddress = await hre.upgrades.erc1967.getAdminAddress(proxyAddress);

    const proxyAdmin = await getProxyAdminContract(hre, proxyAdminAddress);

    // Transfer ProxyAdmin Ownership
    if (admin) {
        const initialProxyAdminOwner = await proxyAdmin.owner();

        if (initialProxyAdminOwner == admin) {
            console.log("ProxyAdmin owner is already correct");
        }
        else if (initialProxyAdminOwner != signerAddr) {
            console.log(`Transferring ProxyAdmin ownership to ${admin}`);
            const transferProxyAdminOwnershipData = proxyAdmin.interface.encodeFunctionData("transferOwnership", [admin]);
            await proposeTransaction(hre, proxyOwnerAddress, proxyAdminAddress, transferProxyAdminOwnershipData, signerWallet, waitForConfirmations, confirmations);
        }
        else {
            console.log(`Transferring ProxyAdmin ownership to ${admin}`);
            const transferAdminOwnershipTx = await proxyAdmin.transferOwnership(admin);
            await transferAdminOwnershipTx.wait();
        }
    }

    const implementationAddress = await hre.upgrades.erc1967.getImplementationAddress(proxyAddress);

    const proxyMasterMinterAddress = await tokenProxy.masterMinter();
    const proxyPauserAddress = await tokenProxy.pauser();
    const proxyBlacklisterAddress = await tokenProxy.blacklister();
    const proxyAdminOwnerAddress = await proxyAdmin.owner();

    const version = await getImplementationVersion(hre, implementationAddress);

    return {
        proxy: {
            address: proxyAddress,
            owner: proxyOwnerAddress,
            masterMinter: proxyMasterMinterAddress,
            pauser: proxyPauserAddress,
            blacklister: proxyBlacklisterAddress
        },
        implementation: {
            address: implementationAddress,
            version: version
        },
        proxyAdmin: {
            address: proxyAdminAddress,
            owner: proxyAdminOwnerAddress
        }
    }
}

module.exports = {
    deploy, update, updateWithSafe
}
