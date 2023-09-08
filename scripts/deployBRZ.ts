import { ethers, upgrades } from "hardhat";
import hre from  "hardhat";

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
  const BRZTokenFactory = await ethers.getContractFactory("BRZToken");
  console.log("Deploying logic contract...");
  const brzProxy = await upgrades.deployProxy(
    BRZTokenFactory,
    ["BRZ Token", "BRZ", "BRZ Token", 18, deployerAddr, safeMinter, safeMinter, deployerAddr],
    { initializer: 'initialize' }
  );

  const logicAddr = await upgrades.erc1967.getImplementationAddress(brzProxy.address);
  console.log("Logic address:", logicAddr);
  console.log("Proxy deployed at:", brzProxy.address);

  // configure minter 1000000000000000000000000
  const brzToken = BRZTokenFactory.attach(brzProxy.address);
  const brzTokenDeployed = brzToken.connect(deployer);
  const configureMinterTx = await brzTokenDeployed.configureMinter(safeMinter, ethers.utils.parseEther("1000000000000000000000000"));
  const configureMinterReceipt = await configureMinterTx.wait();
  const masterMinterTx = await brzTokenDeployed.updateMasterMinter(safeMinter);
  const masterMinterReceipt = await masterMinterTx.wait();
  console.log("Minter configured:", configureMinterReceipt.events[0].args);
  console.log("New master mint:", masterMinterReceipt.events[0].args);

  // Transfer proxy admin role
  console.log("Changing proxy admin...");
  const transferOwnershipTx = await brzTokenDeployed.transferOwnership(safeAdmin);
  const transferOwnershipReceipt = await transferOwnershipTx.wait();
  console.log("Proxy admin changed:", transferOwnershipReceipt.events[0].args);
  console.log("Proxy admin changed to:", await brzProxy.owner());


  //wait for 5 block transactions to ensure deployment before verifying
  await brzProxy.deployTransaction.wait(5);

  //verify (source: https://hardhat.org/hardhat-runner/plugins/nomiclabs-hardhat-etherscan#using-programmatically)
  await hre.run("verify:verify", {
     address: myContract.address,
     contract: "contracts/MyContract.sol:MyContract", //Filename.sol:ClassName
     constructorArguments: [arg1, arg2, arg3],
  });
}

main()
  .then(() => process.exit(0))
  .catch(error => {
    console.error(error);
    process.exit(1);
  });
