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
  const ARZTokenFactory = await ethers.getContractFactory("ARZToken");
  console.log("Deploying logic contract...");
  const ARZProxy = await upgrades.deployProxy(
    ARZTokenFactory,
    ["ARZ Token", "ARZ", "ARZ Token", 18, deployerAddr, safeMinter, safeMinter, deployerAddr],
    { initializer: 'initialize' }
  );
  console.log("Proxy deployed at:", ARZProxy.address);

  // configure minter 1000000000000000000000000
  const ARZToken = ARZTokenFactory.attach(ARZProxy.address);
  const ARZTokenDeployed = ARZToken.connect(deployer);
  const configureMinterTx = await ARZTokenDeployed.configureMinter(safeMinter, ethers.utils.parseEther("1000000000000000000000000"));
  const configureMinterReceipt = await configureMinterTx.wait();
  const masterMinterTx = await ARZTokenDeployed.updateMasterMinter(safeMinter);
  const masterMinterReceipt = await masterMinterTx.wait();
  console.log("Minter configured:", configureMinterReceipt.events[0].args);
  console.log("New master mint:", masterMinterReceipt.events[0].args);

  // Transfer proxy admin role
  console.log("Changing proxy admin...");
  const transferOwnershipTx = await ARZTokenDeployed.transferOwnership(safeAdmin);
  const transferOwnershipReceipt = await transferOwnershipTx.wait();
  console.log("Proxy admin changed:", transferOwnershipReceipt.events[0].args);
  console.log("Proxy admin changed to:", await ARZProxy.owner());
}

main()
  .then(() => process.exit(0))
  .catch(error => {
    console.error(error);
    process.exit(1);
  });
