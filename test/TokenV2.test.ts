import { expect } from "chai";
import { ethers, upgrades } from "hardhat";
import { Signer } from "ethers";
import { TokenV2 } from "../src/types";


describe("TokenV2", function () {
  let token: TokenV2;
  let owner: Signer, minter: Signer, nonMinter: Signer;
  let ownerAddress: string, minterAddr: string, nonMinterAddr: string;

  beforeEach(async function () {
    [owner, minter, nonMinter] = await ethers.getSigners();
    ownerAddress = await owner.getAddress();
    minterAddr = await minter.getAddress();
    nonMinterAddr = await nonMinter.getAddress();

    const TokenFactory = await ethers.getContractFactory("TokenV2");

    const deployedToken = await upgrades.deployProxy(TokenFactory, [
      "Test Token", "TST", "Test", 18, minterAddr, minterAddr, minterAddr, ownerAddress
    ]);
    token = await ethers.getContractAt("TokenV2", deployedToken.address);
  });

  describe("Deployment", function () {
    it("Should set the right name", async function () {
      expect(await token.name()).to.equal("Test Token");
    });

    it("Should set the right symbol", async function () {
      expect(await token.symbol()).to.equal("TST");
    });

    it("Should set the right currency", async function () {
      expect(await token._currency()).to.equal("Test");
    });

    it("Should set the right decimals", async function () {
      expect(await token.decimals()).to.equal(18);
    });

    it("Should set the right owner", async function () {
      expect(await token.owner()).to.equal(ownerAddress);
    });
  });

  describe("Transactions", function () {
    it("Should fail if sender doesn't have enough tokens", async function () {
      const initialOwnerBalance = await token.balanceOf(ownerAddress);

      // Try to send 1 token from minter (0 tokens) to owner (1000 tokens).
      // `require` will evaluate false and revert the transaction.
      await expect(
        token.connect(minter).transfer(ownerAddress, 1)
      ).to.be.rejectedWith("ERC20: transfer amount exceeds balance");

      // Owner balance shouldn't have changed.
      expect(await token.balanceOf(ownerAddress)).to.equal(initialOwnerBalance);
    });

    it("Should transfer tokens between accounts", async function () {
      // Mint tokens first for the transfer to be possible
      const mintAmount = ethers.utils.parseUnits("1000", 18);
      await token.connect(minter).configureMinter(minterAddr, mintAmount);
      await token.connect(minter).mint(nonMinterAddr, mintAmount);

      // Transfer 50 tokens from nonMinter to owner.
      await token.connect(nonMinter).transfer(ownerAddress, ethers.utils.parseUnits("50", 18));

      const finalNonMinterBalance = await token.balanceOf(nonMinterAddr);
      const finalOwnerBalance = await token.balanceOf(ownerAddress);

      expect(finalNonMinterBalance).to.equal(mintAmount.sub(ethers.utils.parseUnits("50", 18)));
      expect(finalOwnerBalance).to.equal(ethers.utils.parseUnits("50", 18));
    });

    it("Should allow the owner to mint tokens", async function () {
      const mintAmount = ethers.utils.parseUnits("1000", 18);
      await token.connect(minter).configureMinter(ownerAddress, mintAmount);
      await token.connect(owner).mint(ownerAddress, mintAmount);

      const finalBalance = await token.balanceOf(ownerAddress);
      expect(finalBalance).to.equal(mintAmount);
    });

    it("Should not allow non-minters to mint tokens", async function () {
      const mintAmount = ethers.utils.parseUnits("1000", 18);
      await expect(token.connect(nonMinter).mint(nonMinterAddr, mintAmount))
        .to.be.revertedWith("caller is not a minter");
    });

    it("Should allow minters to burn their tokens", async function () {
      const mintAmount = ethers.utils.parseUnits("1000", 18);
      const caller = token.connect(minter);
      await caller.configureMinter(minterAddr, mintAmount)
      await caller.mint(minterAddr, mintAmount);

      const burnAmount = ethers.utils.parseUnits("500", 18);
      await token.connect(minter).burn(burnAmount);

      const finalBalance = await token.balanceOf(minterAddr);
      expect(finalBalance).to.be.equal(mintAmount.sub(burnAmount));
    });

    it("Should not allow non-minters to burn tokens", async function () {
      const burnAmount = ethers.utils.parseUnits("100", 18);
      await expect(token.connect(nonMinter).burn(burnAmount))
        .to.be.revertedWith("caller is not a minter");
    });

    it("Should allow the pauser to pause the contract", async function () {
      await token.connect(minter).pause();
      expect(await token.paused()).to.be.true;
    });

    it("Should not allow non-pausers to pause the contract", async function () {
      await expect(token.connect(nonMinter).pause())
        .to.be.revertedWith("caller is not the pauser");
    });

    it("Should allow to approve spending of tokens", async function () {
      const approvalAmount = ethers.utils.parseUnits("100", 18);
      await token.connect(nonMinter).approve(ownerAddress, approvalAmount);
      const allowance = await token.allowance(nonMinterAddr, ownerAddress);
      expect(allowance).to.equal(approvalAmount);
    });

  });
});