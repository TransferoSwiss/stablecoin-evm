import { task } from "hardhat/config";
import { verify } from '../helpers/verifier';
import { deploy } from '../helpers/deployer';
import { boolean, string } from "hardhat/internal/core/params/argumentTypes";


task("deployToken", "Deploy token with proxy")
  .addParam("token", "Token to deploy")
  .addParam("minter", "Minter of the token")
  .addParam("admin", "Admin of the token")
  .addParam("verify", "Verify contracts on explorers", true, boolean, true)
  .addParam("initialMintAmount", "Initial mint allowance amount", "1000000", string, true)
  .setAction(async (taskArgs, hre) => {
    const [deployer] = await hre.ethers.getSigners();
    const deployerAddr = await deployer.getAddress();

    const tokenConfig = tokens[taskArgs.token];
    if (!tokenConfig) {
      console.log("Invalid token parameter");
      return;
    }

    console.log('Deploying contracts...');
    const addresses = await deploy(hre, tokenConfig.name, tokenConfig.symbol, tokenConfig.currency, tokenConfig.decimals,
      taskArgs.minter, taskArgs.admin, taskArgs.initialMintAmount);
    console.log(addresses);
    
    console.log("Verifying contracts...");
    if (taskArgs.verify) {
      await verify(hre,
        addresses.proxy.address,
        [addresses.implementation.address, deployerAddr]
      );
    }
  });

type TokenConfig = {
  name: string;
  symbol: string;
  currency: string;
  decimals: number;
};

const tokens: Record<string, TokenConfig> = {
  "BRZ": {
    name: "BRZ Token",
    symbol: "BRZ",
    currency: "BRZ Token",
    decimals: 18
  },
  "ARZ": {
    name: "ARZ Token",
    symbol: "ARZ",
    currency: "ARZ Token",
    decimals: 18
  },
  "CLZ": {
    name: "CLZ Token",
    symbol: "CLZ",
    currency: "CLZ Token",
    decimals: 18
  },
  "TEST": {
    name: "TEST Token",
    symbol: "TEST",
    currency: "TEST Token",
    decimals: 18
  }
};
