import { Contract } from "ethers";
import { HardhatRuntimeEnvironment } from "hardhat/types";

export const getProxyAdminContract = async (
    hre: HardhatRuntimeEnvironment,
    proxyAdminAddress: string
): Promise<Contract> => {
    const ProxyAdminABI: any[] = require("@openzeppelin/contracts/build/contracts/ProxyAdmin.json").abi;
    return await hre.ethers.getContractAt(ProxyAdminABI, proxyAdminAddress);
}

module.exports = {
    getProxyAdminContract,
}