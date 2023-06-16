//   Name: Mr. Black Token
// Symbol: MBLK
// Currency: Mr. Black
// Decimals: 18
// minter/pauser/blacklister/owner: 0x7DfFF167F44Ce80E666Ec72A521C88907b90A23B

import { ethers, upgrades } from "hardhat";

async function main() {
  // Acquiring accounts from our wallet
  const [deployer] = await ethers.getSigners();

  const safeMinter = "0x7DfFF167F44Ce80E666Ec72A521C88907b90A23B";
  const safeAdmin = "0x26a2468cF026F6DC7315f0a31b662FC26eA67723";

  console.log(
    "Deploying contracts with the account:",
    deployer.address
  );

  // Deploying our smart contract
  const MrBlackTokenFactory = await ethers.getContractFactory("MrBlackToken");
  console.log("Deploying logic contract...");
  const mrBlackProxy = await upgrades.deployProxy(MrBlackTokenFactory, ["Mr. Black Token", "MBLK", "Mr. Black", 18, deployer, deployer, deployer, deployer], { initializer: 'initialize' });

  console.log("Proxy deployed at:", mrBlackProxy.address);

  const proxyAdminABI = [{"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"previousOwner","type":"address"},{"indexed":true,"internalType":"address","name":"newOwner","type":"address"}],"name":"OwnershipTransferred","type":"event"},{"inputs":[{"internalType":"contract TransparentUpgradeableProxy","name":"proxy","type":"address"},{"internalType":"address","name":"newAdmin","type":"address"}],"name":"changeProxyAdmin","outputs":[],"stateMutability":"nonpayable","type":"function"},{"inputs":[{"internalType":"contract TransparentUpgradeableProxy","name":"proxy","type":"address"}],"name":"getProxyAdmin","outputs":[{"internalType":"address","name":"","type":"address"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"contract TransparentUpgradeableProxy","name":"proxy","type":"address"}],"name":"getProxyImplementation","outputs":[{"internalType":"address","name":"","type":"address"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"owner","outputs":[{"internalType":"address","name":"","type":"address"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"renounceOwnership","outputs":[],"stateMutability":"nonpayable","type":"function"},{"inputs":[{"internalType":"address","name":"newOwner","type":"address"}],"name":"transferOwnership","outputs":[],"stateMutability":"nonpayable","type":"function"},{"inputs":[{"internalType":"contract TransparentUpgradeableProxy","name":"proxy","type":"address"},{"internalType":"address","name":"implementation","type":"address"}],"name":"upgrade","outputs":[],"stateMutability":"nonpayable","type":"function"},{"inputs":[{"internalType":"contract TransparentUpgradeableProxy","name":"proxy","type":"address"},{"internalType":"address","name":"implementation","type":"address"},{"internalType":"bytes","name":"data","type":"bytes"}],"name":"upgradeAndCall","outputs":[],"stateMutability":"payable","type":"function"}];

  const adminInstance = await ethers.getContractAt(proxyAdminABI, (await upgrades.admin.getInstance()).address);
  
  // Transfer proxy admin role
  console.log("Changing proxy admin...");
  await adminInstance.connect(deployer).transferOwnership(safeAdmin);
  console.log("Proxy admin changed to:", safeAdmin);
}

main()
  .then(() => process.exit(0))
  .catch(error => {
    console.error(error);
    process.exit(1);
  });
