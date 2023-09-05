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
  const arzProxy = await upgrades.deployProxy(
    ARZTokenFactory,
    ["ARZ Token", "ARZ", "ARZ Token", 18, deployerAddr, safeMinter, safeMinter, deployerAddr],
    { initializer: 'initialize' }
  );

  const logicAddr = await upgrades.erc1967.getImplementationAddress(arzProxy.address);
  console.log("Logic address:", logicAddr);
  console.log("Proxy deployed at:", arzProxy.address);

  // configure minter 1000000000000000000000000
  const arzToken = ARZTokenFactory.attach(arzProxy.address);
  const arzTokenDeployed = arzToken.connect(deployer);
  const configureMinterTx = await arzTokenDeployed.configureMinter(safeMinter, ethers.utils.parseEther("1000000000000000000000000"));
  const configureMinterReceipt = await configureMinterTx.wait();
  const masterMinterTx = await arzTokenDeployed.updateMasterMinter(safeMinter);
  const masterMinterReceipt = await masterMinterTx.wait();
  console.log("Minter configured:", configureMinterReceipt.events[0].args);
  console.log("New master mint:", masterMinterReceipt.events[0].args);

  // Transfer proxy admin role
  console.log("Changing proxy admin...");
  const transferOwnershipTx = await arzTokenDeployed.transferOwnership(safeAdmin);
  const transferOwnershipReceipt = await transferOwnershipTx.wait();
  console.log("Proxy admin changed:", transferOwnershipReceipt.events[0].args);
  console.log("Proxy admin changed to:", await arzProxy.owner());
}

main()
  .then(() => process.exit(0))
  .catch(error => {
    console.error(error);
    process.exit(1);
  });
