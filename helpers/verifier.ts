import { HardhatRuntimeEnvironment } from "hardhat/types";

export const verifyContract = async (hre:HardhatRuntimeEnvironment, contractAddress: string, args: string[], contract?: string) => {
    try {
        await hre.run("verify:verify", {
            address: contractAddress,
            constructorArguments: args,
            contract: contract
        })
    } catch (e) {
        console.log(e)
    }
}

module.exports = {
    verifyContract,
}