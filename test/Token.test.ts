import { ethers, upgrades } from "hardhat";
import { Contract, ContractFactory, Signer } from "ethers";
import { assert, expect } from "chai";

describe("Token", () => {
    let TokenFactory: ContractFactory;
    let token: Contract;
    let owner: Signer, addr1: Signer, nonMinter: Signer;
    let ownerAddress: string, minterAddr: string;

  beforeEach(async () => {
    [owner, addr1, nonMinter] = await ethers.getSigners();
    ownerAddress = await owner.getAddress();
    minterAddr = await addr1.getAddress();

    
    const TokenFactory = await ethers.getContractFactory("Token");
    token = (await upgrades.deployProxy(TokenFactory, ["Test Token", "TST", "Test", 18, ownerAddress, ownerAddress, ownerAddress, ownerAddress]));
  });

    describe("Deployment", () => {
        it("Should set the right name", async () => {
          expect(await token.owner()).to.equal(owner.getAddress());
        });

        it("Should set the right symbol", async () => {
          expect(await token._symbol()).to.equal("TST");
        });

        it("Should set the right currency", async () => {
          expect(await token._currency()).to.equal("Test");
        });

        it("Should set the right decimals", async () => {
          expect(await token._decimals()).to.equal(18);
        });

        it("Should set the right owner", async () => {
          expect(await token.owner()).to.equal(owner.getAddress());
        });
    });

    describe("Transactions", () => {
        it("Should fail if sender doesn't have enough tokens", async () => {
            const initialOwnerBalance = await token.balanceOf(owner.getAddress());

            // Try to send 1 token from addr1 (0 tokens) to owner (1000 tokens).
            // `require` will evaluate false and revert the transaction.
            await expect(
                token.connect(addr1).transfer(owner.getAddress(), 1)
            ).to.be.revertedWith("ERC20: transfer amount exceeds balance");

            // Owner balance shouldn't have changed.
            expect(await token.balanceOf(owner.getAddress())).to.equal(initialOwnerBalance);
        });

        it("Should transfer tokens between accounts", async () => {
            // Transfer 50 tokens from owner to addr1.
            await token.transfer(addr1.getAddress(), 50);
            const finalOwnerBalance = await token.balanceOf(owner.getAddress());
            expect(finalOwnerBalance).to.equal(950);

            const addr1Balance = await token.balanceOf(addr1.getAddress());
            expect(addr1Balance).to.equal(50);

            // Transfer 50 tokens from addr1 to addr2.
            // We use .connect(addr1) to send a transaction from addr1.
            await token.connect(addr1).transfer(nonMinter.getAddress(), 50);
            const finalAddr1Balance = await token.balanceOf(addr1.getAddress());
            expect(finalAddr1Balance).to.equal(0);

            const addr2Balance = await token.balanceOf(nonMinter.getAddress());
            expect(addr2Balance).to.equal(50);
        });

        it("should allow the owner to mint tokens", async () => {
          const mintAmount = ethers.utils.parseUnits("1000", 18);
          await token.connect(addr1).mint(mintAmount);
          const vaultBalance = await token.balanceOf(minterAddr);
          assert(vaultBalance.eq(mintAmount));
        });
      
        it("should not allow non-minters to mint tokens", async () => {
          const mintAmount = ethers.utils.parseUnits("1000", 18);
          await expect(token.connect(nonMinter).mint(mintAmount)).to.be.revertedWith("caller is not a minter");
        });
      
        it("should allow minters to burn their tokens", async () => {
          const mintAmount = ethers.utils.parseUnits("1000", 18);
          const burnAmount = ethers.utils.parseUnits("500", 18);
          await token.connect(addr1).mint(mintAmount);
          await token.connect(addr1).burn(burnAmount);
          const remainingBalance = await token.balanceOf(minterAddr);
          assert(remainingBalance.eq(mintAmount.sub(burnAmount)));
        });
      
        it("should not allow non-minters to burn tokens", async () => {
          const burnAmount = ethers.utils.parseUnits("100", 18);
          await expect(token.connect(nonMinter).burn(burnAmount)).to.be.revertedWith("caller is not a minter");
        });
      
        it("should allow the pauser to pause the contract", async () => {
          await token.connect(addr1).pause();
          assert(await token.paused());
        });
      
        it("should not allow non-pausers to pause the contract", async () => {
          await expect(token.connect(nonMinter).pause()).to.be.revertedWith("caller is not the pauser");
        });
      
        it("should allow to approve spending of tokens", async () => {
          const approvalAmount = ethers.utils.parseUnits("100", 18);
          await token.connect(owner).approve(nonMinter.getAddress(), approvalAmount);
          const allowance = await token.allowance(owner.getAddress(), nonMinter.getAddress());
          assert(allowance.eq(approvalAmount));
        });

    });
});
