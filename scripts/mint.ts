import { BigNumber } from "ethers";
import { ethers } from "hardhat";


async function main() {
    const [minter] = await ethers.getSigners();
    const minterAddr = await minter.getAddress();

    var contractAddress = "";
    var to = "";
    var amount = 0;

    const erc20Token = await ethers.getContractAt('Token', contractAddress);
    let symbol = await erc20Token.symbol();
    let decimals = await erc20Token.decimals();
    let value = amount * (10 ** decimals);

    console.log(`Minting ${amount} ${symbol} to ${to} with minter wallet ${minterAddr}`);
    let tx = await erc20Token.mint(to, BigNumber.from(value.toString()));
    console.log(tx.hash);
  }
  
  main()
    .then(() => process.exit(0))
    .catch(error => {
      console.error(error);
      process.exit(1);
    });