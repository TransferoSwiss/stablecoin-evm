import { HardhatRuntimeEnvironment } from "hardhat/types";
import '@openzeppelin/hardhat-upgrades';
import { getProxyAdminContract } from "./contractsHelper";
import { Signer } from "ethers";

export const deploy = async (hre: HardhatRuntimeEnvironment, name: string, symbol: string, currency: string, 
    decimals: number, minter: string, admin: string, initialMintAmount: string, deployer: Signer) => {

    const deployerAddr = await deployer.getAddress();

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
    let TokenFactory = await hre.ethers.getContractFactory("TokenV2_1");
    TokenFactory = TokenFactory.connect(deployer);

    const deployedProxy = await hre.upgrades.deployProxy(
        TokenFactory,
        constructorArguments,
        { initializer: 'initialize' }
    );
    await deployedProxy.deployTransaction.wait(2);

    const tokenProxy = (await hre.ethers.getContractAt("TokenV2_1", deployedProxy.address)).connect(deployer);

    const proxyAddress = tokenProxy.address;

    if (minter != masterMinter){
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
        } catch(error) {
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
    const proxyAdmin = (await getProxyAdminContract(hre, proxyAdminAddress)).connect(deployer);
    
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

    return {
        proxy: {
            address: proxyAddress,
            owner: proxyOwnerAddress,
            masterMinter: proxyMasterMinterAddress,
            pauser: proxyPauserAddress,
            blacklister: proxyBlacklisterAddress
        },
        implementation: {
            address: implementationAddress
        },
        proxyAdmin: {
            address: proxyAdminAddress,
            owner: proxyAdminOwnerAddress
        }
    }
}

export const update = async (hre: HardhatRuntimeEnvironment, proxyAddress: string, signer: Signer,
    minter?: string, admin?: string, initialMintAmount?: string) => {

    const signerAddr = await signer.getAddress();

    const tokenProxy = (await hre.ethers.getContractAt("TokenV2_1", proxyAddress)).connect(signer);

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
        else if (minter != initialMasterMinterAddress && initialMintAmount){
            const decimals = await tokenProxy.decimals();
            const initialMintAmountParsed = hre.ethers.utils.parseUnits(initialMintAmount, decimals);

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
    
    const proxyAdmin = (await getProxyAdminContract(hre, proxyAdminAddress)).connect(signer);
    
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

    return {
        proxy: {
            address: proxyAddress,
            owner: proxyOwnerAddress,
            masterMinter: proxyMasterMinterAddress,
            pauser: proxyPauserAddress,
            blacklister: proxyBlacklisterAddress
        },
        implementation: {
            address: implementationAddress
        },
        proxyAdmin: {
            address: proxyAdminAddress,
            owner: proxyAdminOwnerAddress
        }
    }
}

module.exports = {
    deploy, update,
}