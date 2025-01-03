import { Contract } from "ethers";
import { HardhatRuntimeEnvironment } from "hardhat/types";

export const getProxyAdminContract = async (
    hre: HardhatRuntimeEnvironment,
    proxyAdminAddress: string
): Promise<Contract> => {
    const ProxyAdminABI: any[] = require("@openzeppelin/contracts/build/contracts/ProxyAdmin.json").abi;
    return await hre.ethers.getContractAt(ProxyAdminABI, proxyAdminAddress);
}

export const getImplementationVersion = async (
    hre: HardhatRuntimeEnvironment,
    implementationAddress: string
): Promise<string> => {
    const implementationCode = await hre.ethers.provider.getCode(implementationAddress);

    const v2Artifacts = await hre.artifacts.readArtifact("TokenV2");
    const v2_1Artifacts = await hre.artifacts.readArtifact("TokenV2_1");
    if (implementationCode === v2Artifacts.deployedBytecode) {
        return "2.0";
    }
    if (implementationCode === v2_1Artifacts.deployedBytecode) {
        return "2.1";
    }
    return "unknown";
}

module.exports = {
    getProxyAdminContract, getImplementationVersion,
}