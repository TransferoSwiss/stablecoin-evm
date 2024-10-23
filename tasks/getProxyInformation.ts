import { task } from "hardhat/config";

task("getProxyInformation", "Get proxy information")
  .addParam("proxy", "The address of the proxy contract")
  .setAction(async (taskArgs, hre) => {
    const proxyAdminAddress = await hre.upgrades.erc1967.getAdminAddress(taskArgs.proxy);
    const implementationAddress = await hre.upgrades.erc1967.getImplementationAddress(taskArgs.proxy);
    

    const TokenFactory = await hre.ethers.getContractFactory("Token");
    const token = TokenFactory.attach(taskArgs.proxy);

    const ProxyAdminFactory = await hre.ethers.getContractFactory("ProxyAdmin");
    const proxyAdmin = ProxyAdminFactory.attach(proxyAdminAddress);

    const proxyMasterMinterAddress = await token.masterMinter();
    const proxyOwnerAddress = await token.owner();
    const proxyPauserAddress = await token.pauser();
    const proxyBlacklisterAddress = await token.blacklister();
    const proxyAdminOwnerAddress = await proxyAdmin.owner();

    const addresses = {
      proxy: {
        address: taskArgs.proxy,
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
    };

    console.log(addresses);
  });
