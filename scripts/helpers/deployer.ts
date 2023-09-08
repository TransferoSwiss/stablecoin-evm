import { run, ethers, upgrades } from "hardhat";

export const deploy = async (name: string, symbol:string, currency:string, decimalsStr:string, masterMinter:string, pauser:string, blacklister:string, initialMintAmount:string) => {
    
    const [deployer] = await ethers.getSigners();
    const deployerAddr = await deployer.getAddress();
    const safeMinter = process.env.SAFE_MINTER || "";
    const safeAdmin = process.env.SAFE_ADMIN || "";
    const decimals = parseInt(decimalsStr);
    const constructorArguments = [name, symbol, currency, decimals, masterMinter, pauser, blacklister, deployerAddr];

    // Deploying our smart contracts
    const TokenFactory = await ethers.getContractFactory("Token");
    const tokenProxy = await upgrades.deployProxy(
        TokenFactory,
        constructorArguments,
        { initializer: 'initialize' }
    );

    // Configure minter
    const token = TokenFactory.attach(tokenProxy.address);
    const tokenDeployed = token.connect(deployer);
    const configureMinterTx = await tokenDeployed.configureMinter(safeMinter, ethers.utils.parseUnits(initialMintAmount));
    const configureMinterReceipt = await configureMinterTx.wait();
    const masterMinterTx = await tokenDeployed.updateMasterMinter(safeMinter);
    const masterMinterAddress = await tokenDeployed.masterMinter();

    const ProxyTokenFactory = await ethers.getContractFactory("TokenProxy");
    const proxy = ProxyTokenFactory.attach(tokenProxy.address);
    const proxyDeployed = proxy.connect(deployer);
    const logicAddress = await upgrades.erc1967.getImplementationAddress(proxy.address);
    
    // Transfer Proxy Ownership
    const transferOwnershipTx = await tokenDeployed.transferOwnership(safeAdmin);
    const transferOwnershipReceipt = await transferOwnershipTx.wait();
    const proxyOwner =  await tokenProxy.owner();

    return {
        deployedAddresses: {
        logicAddress: logicAddress,
        proxyAddress: tokenProxy.address,
        masterMinterAddress: masterMinterAddress,
        proxyOwner: proxyOwner,
        },
    }
}

module.exports = {
    deploy,
}