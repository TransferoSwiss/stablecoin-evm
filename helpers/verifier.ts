import { HardhatRuntimeEnvironment } from "hardhat/types";

export const verify = async (hre:HardhatRuntimeEnvironment, contractAddress: string, args: string[]) => {
    try {
        await hre.run("verify:verify", {
            address: contractAddress,
            constructorArguments: args,
        })
    } catch (e) {
        console.log(e)
    }
}

module.exports = {
    verify,
}