import { task } from "hardhat/config";
import { verify } from '../helpers/verifier';
import { deploy } from '../helpers/deployer';


task("deployToken", "Deploy token with proxy")
  .addParam("token", "Token to deploy")
  .addOptionalParam("minter", "Minter of the token")
  .addOptionalParam("admin", "Admin of the token")
  .addOptionalParam("initialMintAmount", "Initial mint allowance amount", "1000000")
  .addFlag("verify", "Verify contracts on explorers")
  .setAction(async (taskArgs, hre) => {
    const [deployer] = await hre.ethers.getSigners();
    const deployerAddr = await deployer.getAddress();

    const tokenConfig = tokens[taskArgs.token];
    if (!tokenConfig) {
      console.log("Invalid token parameter");
      return;
    }

    const minter = taskArgs.minter ?? deployerAddr;
    const admin = taskArgs.admin ?? deployerAddr;

    console.log('Deploying contracts...');
    const addresses = await deploy(hre, tokenConfig.name, tokenConfig.symbol, tokenConfig.currency, tokenConfig.decimals,
      minter, admin, taskArgs.initialMintAmount);
    console.log(addresses);

    if (taskArgs.verify) {
      console.log("Verifying contracts...");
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
