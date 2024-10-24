import { HardhatRuntimeEnvironment } from "hardhat/types";

export const deploy = async (hre: HardhatRuntimeEnvironment, name: string, symbol: string, currency: string, decimals: number, minter: string, admin: string, initialMintAmount: string) => {

    const [deployer] = await hre.ethers.getSigners();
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
    const TokenFactory = await hre.ethers.getContractFactory("Token");
    const tokenProxy = await hre.upgrades.deployProxy(
        TokenFactory,
        constructorArguments,
        { initializer: 'initialize' }
    );

    // Configure minter
    const token = TokenFactory.attach(tokenProxy.address);
    const tokenDeployed = token.connect(deployer);

    if (minter != masterMinter){
        const initialMintAmountParsed = hre.ethers.utils.parseUnits(initialMintAmount, decimals);
        const configureMinterTx = await tokenDeployed.configureMinter(minter, initialMintAmountParsed);
        await configureMinterTx.wait();
    
        const masterMinterTx = await tokenDeployed.updateMasterMinter(minter);
        await masterMinterTx.wait();
    }
    else {
        console.log("Master minter is already correct");
    }

    const ProxyTokenFactory = await hre.ethers.getContractFactory("TokenProxy");
    const proxy = ProxyTokenFactory.attach(tokenProxy.address);
    const implementationAddress = await hre.upgrades.erc1967.getImplementationAddress(proxy.address);

    // Transfer Proxy Ownership
    if (owner != admin) {
        const transferOwnershipTx = await tokenDeployed.transferOwnership(admin);
        await transferOwnershipTx.wait();
    }
    else {
        console.log("Proxy owner is already correct");
    }

    // Transfer ProxyAdmin Ownership
    const proxyAdminAddress = await hre.upgrades.erc1967.getAdminAddress(proxy.address);

    const ProxyAdminFactory = await hre.ethers.getContractFactory("ProxyAdmin");
    const proxyAdmin = ProxyAdminFactory.attach(proxyAdminAddress);

    const initialProxyAdminOwner = await proxyAdmin.owner();

    if (initialProxyAdminOwner == admin) {
        console.log("ProxyAdmin owner is already correct");
    }
    else if (initialProxyAdminOwner != deployerAddr) {
        console.log("Deployer is not the owner of ProxyAdmin and is not able to change ownership");
    }
    else {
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
            address: tokenProxy.address,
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

export const update = async (hre: HardhatRuntimeEnvironment, proxyAddress: string, minter?: string, admin?: string, initialMintAmount?: string) => {

    const [deployer] = await hre.ethers.getSigners();
    const deployerAddr = await deployer.getAddress();

    const TokenFactory = await hre.ethers.getContractFactory("Token");
    const tokenProxy = TokenFactory.attach(proxyAddress);
    
    const initialOwnerAddress = await tokenProxy.owner();
    if (deployerAddr != initialOwnerAddress) {
        throw Error("Deployer is not the current owner and is not able to transfer ownership");
    }

    // Configure minter, pause and blacklister
    if (minter) {

        // TODO: Uncomment this when an updatePauser is added to Token contract 
        // const initialPauser = await tokenProxy.pauser();
        // if (initialPauser == minter) {
        //     console.log("Pauser is already correct");
        // }
        // else {
        //     console.log(`Updating pauser to ${minter}`);
        //     const pauserTx = await tokenProxy.updatePauser(minter);
        //     await pauserTx.wait();
        // }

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
        if (initialMasterMinterAddress != deployerAddr) {
            console.log("Deployer is not the current master minter and is not able to change it");
        }
        else if (minter != initialMasterMinterAddress && initialMintAmount){
            const decimals = await tokenProxy.decimals();
            const initialMintAmountParsed = hre.ethers.utils.parseUnits(initialMintAmount, decimals);

            console.log(`Configuring minter to ${minter} with mint allowance to ${initialMintAmount}`);
            const configureMinterTx = await tokenProxy.configureMinter(minter, initialMintAmountParsed);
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
    
    const ProxyAdminFactory = await hre.ethers.getContractFactory("ProxyAdmin");
    const proxyAdmin = ProxyAdminFactory.attach(proxyAdminAddress);
    
    // Transfer ProxyAdmin Ownership
    if (admin) {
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
    }
    
    const implementationAddress = await hre.upgrades.erc1967.getImplementationAddress(proxyAddress);

    const proxyMasterMinterAddress = await tokenProxy.masterMinter();
    const proxyOwnerAddress = await tokenProxy.owner();
    const proxyPauserAddress = await tokenProxy.pauser();
    const proxyBlacklisterAddress = await tokenProxy.blacklister();
    const proxyAdminOwnerAddress = await proxyAdmin.owner();

    return {
        proxy: {
            address: tokenProxy.address,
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