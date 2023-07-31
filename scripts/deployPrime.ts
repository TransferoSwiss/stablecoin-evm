import { ethers, upgrades } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();

  const deployerAddr = await deployer.getAddress();
  const safeMinter = process.env.SAFE_MINTER || "";
  const safeAdmin = process.env.SAFE_ADMIN || "";
  
  console.log(
    "Deploying contracts with the account:",
    deployerAddr
  );

  // Deploying our smart contract
  const PrimeTokenFactory = await ethers.getContractFactory("PrimeToken");
  console.log("Deploying logic contract...");
  const PrimeProxy = await upgrades.deployProxy(
    PrimeTokenFactory,
    ["TSAG T", "Token", "TSAG T", 18, deployerAddr, safeMinter, safeMinter, deployerAddr],
    { initializer: 'initialize' }
  );
  console.log("Proxy deployed at:", PrimeProxy.address);

  // configure minter 1000000000000000000000000
  const PrimeToken = PrimeTokenFactory.attach(PrimeProxy.address);
  const PrimeTokenDeployed = PrimeToken.connect(deployer);
  const configureMinterTx = await PrimeTokenDeployed.configureMinter(safeMinter, ethers.utils.parseEther("1000000000000000000000000"));
  const configureMinterReceipt = await configureMinterTx.wait();
  const masterMinterTx = await PrimeTokenDeployed.updateMasterMinter(safeMinter);
  const masterMinterReceipt = await masterMinterTx.wait();
  console.log("Minter configured:", configureMinterReceipt.events[0].args);
  console.log("New master mint:", masterMinterReceipt.events[0].args);

  // Transfer proxy admin role
  console.log("Changing proxy admin...");
  const transferOwnershipTx = await PrimeTokenDeployed.transferOwnership(safeAdmin);
  const transferOwnershipReceipt = await transferOwnershipTx.wait();
  console.log("Proxy admin changed:", transferOwnershipReceipt.events[0].args);
  console.log("Proxy admin changed to:", await PrimeProxy.owner());
}

main()
  .then(() => process.exit(0))
  .catch(error => {
    console.error(error);
    process.exit(1);
  });
