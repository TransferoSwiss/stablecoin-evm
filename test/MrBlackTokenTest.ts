import { ethers, upgrades } from "hardhat";
import { Contract, ContractFactory, Signer } from "ethers";
import { assert, expect } from "chai";

describe("MrBlackToken", () => {
    let MrBlackTokenFactory: ContractFactory;
    let mrBlackToken: Contract;
    let owner: Signer, addr1: Signer, nonMinter: Signer;
    let ownerAddress: string, minterAddr: string, pauserAddr: string, blacklisterAddr: string;

  beforeEach(async () => {
    [owner, addr1, nonMinter] = await ethers.getSigners();
    ownerAddress = await owner.getAddress();
    minterAddr, pauserAddr, blacklisterAddr = await addr1.getAddress();

    
    const MrBlackTokenFactory = await ethers.getContractFactory("MrBlackToken");
    mrBlackToken = (await upgrades.deployProxy(MrBlackTokenFactory, ["Mr. Black Token", "MBLK", "Mr. Black", 18, ownerAddress, ownerAddress, ownerAddress, ownerAddress]));
  });

    describe("Deployment", () => {
        it("Should set the right name", async () => {
          expect(await mrBlackToken.owner()).to.equal(owner.getAddress());
        });

        it("Should set the right symbol", async () => {
          expect(await mrBlackToken._symbol()).to.equal("MBLK");
        });

        it("Should set the right currency", async () => {
          expect(await mrBlackToken._currency()).to.equal("Mr. Black");
        });

        it("Should set the right decimals", async () => {
          expect(await mrBlackToken._decimals()).to.equal(18);
        });

        it("Should set the right owner", async () => {
          expect(await mrBlackToken.owner()).to.equal(owner.getAddress());
        });

        // add more tests for initial deployment state
    });

    describe("Transactions", () => {
        it("Should fail if sender doesn't have enough tokens", async () => {
            const initialOwnerBalance = await mrBlackToken.balanceOf(owner.getAddress());

            // Try to send 1 token from addr1 (0 tokens) to owner (1000 tokens).
            // `require` will evaluate false and revert the transaction.
            await expect(
                mrBlackToken.connect(addr1).transfer(owner.getAddress(), 1)
            ).to.be.revertedWith("ERC20: transfer amount exceeds balance");

            // Owner balance shouldn't have changed.
            expect(await mrBlackToken.balanceOf(owner.getAddress())).to.equal(initialOwnerBalance);
        });

        it("Should transfer tokens between accounts", async () => {
            // Transfer 50 tokens from owner to addr1.
            await mrBlackToken.transfer(addr1.getAddress(), 50);
            const finalOwnerBalance = await mrBlackToken.balanceOf(owner.getAddress());
            expect(finalOwnerBalance).to.equal(950);

            const addr1Balance = await mrBlackToken.balanceOf(addr1.getAddress());
            expect(addr1Balance).to.equal(50);

            // Transfer 50 tokens from addr1 to addr2.
            // We use .connect(addr1) to send a transaction from addr1.
            await mrBlackToken.connect(addr1).transfer(nonMinter.getAddress(), 50);
            const finalAddr1Balance = await mrBlackToken.balanceOf(addr1.getAddress());
            expect(finalAddr1Balance).to.equal(0);

            const addr2Balance = await mrBlackToken.balanceOf(nonMinter.getAddress());
            expect(addr2Balance).to.equal(50);
        });

        it("should allow the owner to mint tokens", async () => {
          const mintAmount = ethers.utils.parseUnits("1000", 18);
          await mrBlackToken.connect(addr1).mint(mintAmount);
          const vaultBalance = await mrBlackToken.balanceOf(minterAddr);
          assert(vaultBalance.eq(mintAmount));
        });
      
        it("should not allow non-minters to mint tokens", async () => {
          const mintAmount = ethers.utils.parseUnits("1000", 18);
          await expect(mrBlackToken.connect(nonMinter).mint(mintAmount)).to.be.revertedWith("caller is not a minter");
        });
      
        it("should allow minters to burn their tokens", async () => {
          const mintAmount = ethers.utils.parseUnits("1000", 18);
          const burnAmount = ethers.utils.parseUnits("500", 18);
          await mrBlackToken.connect(addr1).mint(mintAmount);
          await mrBlackToken.connect(addr1).burn(burnAmount);
          const remainingBalance = await mrBlackToken.balanceOf(minterAddr);
          assert(remainingBalance.eq(mintAmount.sub(burnAmount)));
        });
      
        it("should not allow non-minters to burn tokens", async () => {
          const burnAmount = ethers.utils.parseUnits("100", 18);
          await expect(mrBlackToken.connect(nonMinter).burn(burnAmount)).to.be.revertedWith("caller is not a minter");
        });
      
        it("should allow the pauser to pause the contract", async () => {
          await mrBlackToken.connect(addr1).pause();
          assert(await mrBlackToken.paused());
        });
      
        it("should not allow non-pausers to pause the contract", async () => {
          await expect(mrBlackToken.connect(nonMinter).pause()).to.be.revertedWith("caller is not the pauser");
        });
      
        it("should allow to approve spending of tokens", async () => {
          const approvalAmount = ethers.utils.parseUnits("100", 18);
          await mrBlackToken.connect(owner).approve(nonMinter.getAddress(), approvalAmount);
          const allowance = await mrBlackToken.allowance(owner.getAddress(), nonMinter.getAddress());
          assert(allowance.eq(approvalAmount));
        });

    });
});
