import { ethers, upgrades } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();

  const deployerAddr = await deployer.getAddress();
  const safeMinter = process.env.SAFE_MINTER || "";
  const safeAdmin = process.env.SAFE_ADMIN || "";
  
  console.log(
    "Configuring contracts with the account:",
    deployerAddr
  );

  // Deploying our smart contract
  console.log("factory...");
  const PrimeTokenFactory = await ethers.getContractFactory("PrimeToken");
  const primeProxyAddress = "0xB5c045C2A7b7aB3b79F2ab7248a27203BF76f19f"

  // configure minter 1000000000000000000000000
  console.log("attach...");
  const PrimeToken = PrimeTokenFactory.attach(primeProxyAddress);
  console.log("connect deployer...");
  const PrimeTokenDeployed = PrimeToken.connect(deployer);
  console.log("config minter...");
  const configureMinterTx = await PrimeTokenDeployed.configureMinter(safeMinter, ethers.utils.parseEther("1000000000000000000000000"));
  console.log("trx check...");
  const configureMinterReceipt = await configureMinterTx.wait();
  console.log("update master minter...");
  const masterMinterTx = await PrimeTokenDeployed.updateMasterMinter(safeMinter);
  console.log("master minter trxn...");
  const masterMinterReceipt = await masterMinterTx.wait();
  console.log("Minter configured:", configureMinterReceipt.events[0].args);
  console.log("New master mint:", masterMinterReceipt.events[0].args);

  // Transfer proxy admin role
  console.log("Changing proxy admin...");
  const transferOwnershipTx = await PrimeTokenDeployed.transferOwnership(safeAdmin);
  const transferOwnershipReceipt = await transferOwnershipTx.wait();
  console.log("Proxy admin changed:", transferOwnershipReceipt.events[0].args);
  //console.log("Proxy admin changed to:", await primeProxy.owner());
}

main()
  .then(() => process.exit(0))
  .catch(error => {
    console.error(error);
    process.exit(1);
  });
