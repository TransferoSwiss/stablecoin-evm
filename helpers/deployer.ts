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

    const initialMintAmountParsed = hre.ethers.utils.parseUnits(initialMintAmount, decimals);
    const configureMinterTx = await tokenDeployed.configureMinter(minter, initialMintAmountParsed);
    await configureMinterTx.wait();

    const masterMinterTx = await tokenDeployed.updateMasterMinter(minter);
    await masterMinterTx.wait();

    const ProxyTokenFactory = await hre.ethers.getContractFactory("TokenProxy");
    const proxy = ProxyTokenFactory.attach(tokenProxy.address);
    const implementationAddress = await hre.upgrades.erc1967.getImplementationAddress(proxy.address);

    // Transfer Proxy Ownership
    const transferOwnershipTx = await tokenDeployed.transferOwnership(admin);
    await transferOwnershipTx.wait();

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

module.exports = {
    deploy,
}