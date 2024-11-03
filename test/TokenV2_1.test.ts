import { expect } from "chai";
import { ethers, upgrades } from "hardhat";
import { Signer } from "ethers";
import { TokenV2_1 } from "../src/types";

describe("TokenV2_1", function () {
    let token: TokenV2_1;
    let deployer: Signer, owner: Signer, masterMinter: Signer, pauser: Signer, blacklister: Signer;
    let minter: Signer, nonMinter: Signer, recipient: Signer;
    let masterMinterAddress: string, pauserAddress: string, blacklisterAddress: string, ownerAddress: string;
    let minterAddress: string, nonMinterAddress: string, recipientAddress: string;

    beforeEach(async function () {
        [deployer, owner, masterMinter, pauser, blacklister, minter, nonMinter, recipient] = await ethers.getSigners();
        ownerAddress = await owner.getAddress();
        masterMinterAddress = await masterMinter.getAddress();
        pauserAddress = await pauser.getAddress();
        blacklisterAddress = await blacklister.getAddress();

        minterAddress = await minter.getAddress();
        nonMinterAddress = await nonMinter.getAddress();
        recipientAddress = await recipient.getAddress();

        const TokenFactory = await ethers.getContractFactory("TokenV2_1");

        const deployedToken = await upgrades.deployProxy(TokenFactory, [
            "Test Token", "TST", "USD", 18, masterMinterAddress, pauserAddress, blacklisterAddress, ownerAddress
        ]);
        token = await ethers.getContractAt("TokenV2_1", deployedToken.address);
    });

    describe("Deployment", function () {
        it("Should set the correct name, symbol, currency and decimals", async function () {
            expect(await token.name()).to.equal("Test Token");
            expect(await token.symbol()).to.equal("TST");
            expect(await token.currency()).to.equal("USD");
            expect(await token.decimals()).to.equal(18);
        });

        it("Should set the correct master minter, pauser, blacklister and owner", async function () {
            expect(await token.masterMinter()).to.equal(masterMinterAddress);
            expect(await token.pauser()).to.equal(pauserAddress);
            expect(await token.blacklister()).to.equal(blacklisterAddress);
            expect(await token.owner()).to.equal(ownerAddress);
        });
    });

    describe("Transactions", function () {
        it("Should fail if sender does not have enough tokens", async function () {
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
          await token.connect(masterMinter).addMinter(minterAddress, mintAmount);
          await token.connect(minter).mint(nonMinterAddress, mintAmount);
    
          // Transfer 50 tokens from nonMinter to owner.
          await token.connect(nonMinter).transfer(ownerAddress, ethers.utils.parseUnits("50", 18));
    
          const finalNonMinterBalance = await token.balanceOf(nonMinterAddress);
          const finalOwnerBalance = await token.balanceOf(ownerAddress);
    
          expect(finalNonMinterBalance).to.equal(mintAmount.sub(ethers.utils.parseUnits("50", 18)));
          expect(finalOwnerBalance).to.equal(ethers.utils.parseUnits("50", 18));
        });
    });

    describe("Minting", function () {
        beforeEach(async function () {
            await token.connect(masterMinter).addMinter(minterAddress, ethers.utils.parseUnits("1000", 18));
        });

        it("Should allow the master minter to add a minter", async function () {
            expect(await token.isMinter(minterAddress)).to.be.true;
        });

        it("Should allow the master minter to remove a minter", async function () {
            await token.connect(masterMinter).removeMinter(minterAddress);
            expect(await token.isMinter(minterAddress)).to.be.false;
        });

        it("Should allow a minter to mint tokens within their allowance", async function () {
            await token.connect(minter).mint(recipientAddress, ethers.utils.parseUnits("500", 18));
            expect(await token.balanceOf(recipientAddress)).to.equal(ethers.utils.parseUnits("500", 18));
        });

        it("Should prevent a non minter to mint tokens", async function () {
            await expect(
                token.connect(nonMinter).mint(recipientAddress, ethers.utils.parseUnits("1500", 18))
            ).to.be.revertedWith("Caller is not a minter");
        });

        it("Should prevent a minter to exceed their allowance", async function () {
            await expect(
                token.connect(minter).mint(recipientAddress, ethers.utils.parseUnits("1500", 18))
            ).to.be.revertedWith("Amount exceeds minter's allowance");
        });

        it("Should have the correct minter allowance amount", async function () {
            expect(await token.minterAllowance(minterAddress)).to.equal(ethers.utils.parseUnits("1000", 18));
        });

        it("Should emit Mint event on successful mint", async function () {
            await expect(token.connect(minter).mint(recipientAddress, ethers.utils.parseUnits("200", 18)))
                .to.emit(token, "Mint")
                .withArgs(minterAddress, recipientAddress, ethers.utils.parseUnits("200", 18));
        });
    });

    describe("Burning", function () {
        beforeEach(async function () {
            await token.connect(masterMinter).addMinter(minterAddress, ethers.utils.parseUnits("1000", 18));
            await token.connect(minter).mint(minterAddress, ethers.utils.parseUnits("500", 18));
        });

        it("Should allow a minter to burn tokens", async function () {
            await token.connect(minter).burn(ethers.utils.parseUnits("100", 18));
            expect(await token.balanceOf(minterAddress)).to.equal(ethers.utils.parseUnits("400", 18));
        });

        it("Should prevent a non minter to burn tokens", async function () {
            await expect(
                token.connect(nonMinter).burn(ethers.utils.parseUnits("1500", 18))
            ).to.be.revertedWith("Caller is not a minter");
        });

        it("Should emit Burn event on successful burn", async function () {
            await expect(token.connect(minter).burn(ethers.utils.parseUnits("50", 18)))
                .to.emit(token, "Burn")
                .withArgs(minterAddress, ethers.utils.parseUnits("50", 18));
        });
    });

    describe("Pausing", function () {
        it("Should allow the pauser to pause the contract", async function () {
            await token.connect(pauser).pause();
            expect(await token.paused()).to.be.true;
        });

        it("Should prevent a non pauser to pause the contract", async function () {
            await expect(
                token.connect(deployer).pause()
            ).to.be.revertedWith("Caller is not the pauser");
        });

        it("Should prevent minting when paused", async function () {
            await token.connect(masterMinter).addMinter(minterAddress, ethers.utils.parseUnits("1000", 18));

            await token.connect(pauser).pause();

            // Attempt to mint and expect it to be reverted
            await expect(
                token.connect(minter).mint(recipientAddress, ethers.utils.parseUnits("500", 18))
            ).to.be.revertedWith("ERC20Pausable: token transfer while paused");
        });

        it("Should prevent burning when paused", async function () {
            const mintAmount = ethers.utils.parseUnits("1000", 18);
            await token.connect(masterMinter).addMinter(minterAddress, mintAmount);

            await token.connect(pauser).pause();

            // Attempt to burn and expect it to be reverted
            await expect(
                token.connect(minter).burn(ethers.utils.parseUnits("500", 18))
            ).to.be.revertedWith("ERC20Pausable: token transfer while paused");
        });

        it("Should prevent transferring when paused", async function () {
            await token.connect(pauser).pause();

            // Attempt to transfer and expect it to be reverted
            await expect(
                token.connect(minter).transfer(recipientAddress, ethers.utils.parseUnits("500", 18))
            ).to.be.revertedWith("ERC20Pausable: token transfer while paused");
        });

        it("Should prevent transferring from when paused", async function () {
            // Mint tokens first for the transfer to be possible
            const mintAmount = ethers.utils.parseUnits("1000", 18);
            await token.connect(masterMinter).addMinter(minterAddress, mintAmount);
            await token.connect(minter).mint(minterAddress, mintAmount);
            
            // Approve first from the transferFrom to be possible
            await token.connect(minter).approve(minterAddress, ethers.utils.parseUnits("100", 18));

            await token.connect(pauser).pause();
            
            // Attempt to transferFrom and expect it to be reverted
            await expect(
                token.connect(minter).transferFrom(minterAddress, recipientAddress, ethers.utils.parseUnits("100", 18))
            ).to.be.revertedWith("ERC20Pausable: token transfer while paused");
        });

        it("Should prevent approving when paused", async function () {
            await token.connect(pauser).pause();

            // Attempt to approve and expect it to be reverted
            await expect(
                token.connect(nonMinter).approve(recipientAddress, ethers.utils.parseUnits("500", 18))
            ).to.be.revertedWith("Pausable: paused");
        });

        it("Should prevent increasing allowance when paused", async function () {
            await token.connect(pauser).pause();

            // Attempt to increase allowance and expect it to be reverted
            await expect(
                token.connect(minter).increaseAllowance(recipientAddress, ethers.utils.parseUnits("500", 18))
            ).to.be.revertedWith("Pausable: paused");
        });

        it("Should prevent decreasing allowance when paused", async function () {
            // Approve first for the decrease allowance to be possible
            await token.connect(minter).approve(recipientAddress, ethers.utils.parseUnits("500", 18));

            await token.connect(pauser).pause();

            // Attempt to decrease allowance and expect it to be reverted
            await expect(
                token.connect(minter).decreaseAllowance(recipientAddress, ethers.utils.parseUnits("500", 18))
            ).to.be.revertedWith("Pausable: paused");
        });

        it("Should allow the pauser to unpause the contract", async function () {
            await token.connect(pauser).pause();
            await token.connect(pauser).unpause();
            expect(await token.paused()).to.be.false;
        });

        it("Should prevent a non pauser to unpause the contract", async function () {
            await token.connect(pauser).pause();
            await expect(
                token.connect(deployer).unpause()
            ).to.be.revertedWith("Caller is not the pauser");
        });

        it("Should allow unpausing", async function () {
            await token.connect(pauser).pause();
            await token.connect(pauser).unpause();
            expect(await token.paused()).to.be.false;
        });

        it("Should prevent pausing an already paused contract", async function () {
            await token.connect(pauser).pause();
            await expect(
                token.connect(pauser).pause()
            ).to.be.revertedWith("Pausable: paused");
        });

        it("Should prevent unpausing an already unpaused contract", async function () {
            await expect(
                token.connect(pauser).unpause()
            ).to.be.revertedWith("Pausable: not paused");
        });
    });

    describe("Blacklisting", function () {
        it("Should allow the blacklister to add an address to the blacklist", async function () {
            await token.connect(blacklister).blacklist(minterAddress);
            expect(await token.isBlacklisted(minterAddress)).to.be.true;
        });

        it("Should prevent a non-blacklister to add an address to the blacklist", async function () {
            await expect(
                token.connect(deployer).blacklist(minterAddress)
            ).to.be.revertedWith("caller is not the blacklister");
        });

        it("Should prevent blacklisted address from transferring tokens", async function () {
            await token.connect(masterMinter).addMinter(minterAddress, ethers.utils.parseUnits("1000", 18));
            await token.connect(minter).mint(minterAddress, ethers.utils.parseUnits("500", 18));
            await token.connect(blacklister).blacklist(minterAddress);
            await expect(
                token.connect(minter).transfer(recipientAddress, ethers.utils.parseUnits("100", 18))
            ).to.be.revertedWith("blacklisted");
        });

        it("Should prevent sending tokens to a blacklisted address", async function () {
            await token.connect(masterMinter).addMinter(minterAddress, ethers.utils.parseUnits("1000", 18));
            await token.connect(minter).mint(minterAddress, ethers.utils.parseUnits("500", 18));
            await token.connect(blacklister).blacklist(recipientAddress);
            await expect(
                token.connect(minter).transfer(recipientAddress, ethers.utils.parseUnits("100", 18))
            ).to.be.revertedWith("blacklisted");
        });

        it("Should allow the blacklister to remove an address from the blacklist", async function () {
            await token.connect(blacklister).blacklist(minterAddress);
            await token.connect(blacklister).unBlacklist(minterAddress);
            expect(await token.isBlacklisted(minterAddress)).to.be.false;
        });

        it("Should prevent a non-blacklister to remove an address from the blacklist", async function () {
            await expect(
                token.connect(deployer).unBlacklist(minterAddress)
            ).to.be.revertedWith("caller is not the blacklister");
        });

        it("Should prevent minting to a blacklisted address", async function () {
            await token.connect(masterMinter).addMinter(minterAddress, ethers.utils.parseUnits("1000", 18));
            await token.connect(blacklister).blacklist(recipientAddress);
            await expect(
                token.connect(minter).mint(recipientAddress, ethers.utils.parseUnits("100", 18))
            ).to.be.revertedWith("blacklisted");
        });

        it("Should prevent burning tokens from a blacklisted address", async function () {
            await token.connect(masterMinter).addMinter(minterAddress, ethers.utils.parseUnits("1000", 18));
            await token.connect(blacklister).blacklist(minterAddress);
            await expect(
                token.connect(minter).burn(ethers.utils.parseUnits("100", 18))
            ).to.be.revertedWith("blacklisted");
        });

        it("Should prevent a blacklisted address to approve a spender", async function () {
            await token.connect(blacklister).blacklist(minterAddress);
            await expect(
                token.connect(minter).approve(recipientAddress, ethers.utils.parseUnits("100", 18))
            ).to.be.revertedWith("blacklisted");
        });

        it("Should prevent approving a blacklisted address to spend", async function () {
            await token.connect(blacklister).blacklist(recipientAddress);
            await expect(
                token.connect(minter).approve(recipientAddress, ethers.utils.parseUnits("100", 18))
            ).to.be.revertedWith("blacklisted");
        });
    });

    describe("Role Management", function () {
        it("Should allow the owner to update the master minter", async function () {
            await token.connect(owner).updateMasterMinter(nonMinterAddress);
            expect(await token.masterMinter()).to.equal(nonMinterAddress);
        });

        it("Should allow the owner to update the pauser", async function () {
            await token.connect(owner).updatePauser(nonMinterAddress);
            expect(await token.pauser()).to.equal(nonMinterAddress);
        });

        it("Should allow the owner to update the blacklister", async function () {
            await token.connect(owner).updateBlacklister(nonMinterAddress);
            expect(await token.blacklister()).to.equal(nonMinterAddress);
        });

        it("Should prevent a non owner to update the master minter", async function () {
            await expect(
                token.connect(nonMinter).updateMasterMinter(nonMinterAddress)
            ).to.be.revertedWith("Ownable: caller is not the owner");
        });

        it("Should prevent a non owner to update the pauser", async function () {
            await expect(
                token.connect(nonMinter).updatePauser(nonMinterAddress)
            ).to.be.revertedWith("Ownable: caller is not the owner");
        });

        it("Should prevent a non owner to update the blacklister", async function () {
            await expect(
                token.connect(nonMinter).updateBlacklister(nonMinterAddress)
            ).to.be.revertedWith("Ownable: caller is not the owner");
        });

        it("Should emit events on role updates", async function () {
            await expect(token.connect(owner).updateMasterMinter(nonMinterAddress))
                .to.emit(token, "MasterMinterChanged")
                .withArgs(nonMinterAddress);

            await expect(token.connect(owner).updatePauser(nonMinterAddress))
                .to.emit(token, "PauserChanged")
                .withArgs(nonMinterAddress);

            await expect(token.connect(owner).updateBlacklister(nonMinterAddress))
                .to.emit(token, "BlacklisterChanged")
                .withArgs(nonMinterAddress);
        });
    });

    describe("Allowance Adjustments", function () {
        beforeEach(async function () {
            await token.connect(masterMinter).addMinter(minterAddress, ethers.utils.parseUnits("1000", 18));
        });

        it("Should allow approving for a spender", async function () {
            await token.connect(minter).approve(recipientAddress, ethers.utils.parseUnits("100", 18));
            expect(await token.allowance(minterAddress, recipientAddress)).to.equal(ethers.utils.parseUnits("100", 18));
        });

        it("Should allow increaseAllowance for a spender", async function () {
            await token.connect(minter).approve(recipientAddress, ethers.utils.parseUnits("100", 18));
            await token.connect(minter).increaseAllowance(recipientAddress, ethers.utils.parseUnits("50", 18));
            expect(await token.allowance(minterAddress, recipientAddress)).to.equal(ethers.utils.parseUnits("150", 18));
        });

        it("Should allow decreaseAllowance for a spender", async function () {
            await token.connect(minter).approve(recipientAddress, ethers.utils.parseUnits("100", 18));
            await token.connect(minter).decreaseAllowance(recipientAddress, ethers.utils.parseUnits("50", 18));
            expect(await token.allowance(minterAddress, recipientAddress)).to.equal(ethers.utils.parseUnits("50", 18));
        });

        it("Should revert decreaseAllowance if attempting to decrease more than current allowance", async function () {
            await token.connect(minter).approve(recipientAddress, ethers.utils.parseUnits("100", 18));
            await expect(
                token.connect(minter).decreaseAllowance(recipientAddress, ethers.utils.parseUnits("150", 18))
            ).to.be.revertedWith("ERC20: decreased allowance below zero");
        });
    });

    describe("Updating Token Metadata", function () {
        it("Should allow the owner to update the token name", async function () {
            await token.connect(owner).updateName("New Token Name");
            expect(await token.name()).to.equal("New Token Name");
        });

        it("Should allow the owner to update the token symbol", async function () {
            await token.connect(owner).updateSymbol("NEW");
            expect(await token.symbol()).to.equal("NEW");
        });

        it("Should allow the owner to update the token currency", async function () {
            await token.connect(owner).updateCurrency("EUR");
            expect(await token.currency()).to.equal("EUR");
        });

        it("Should emit events when updating name, symbol, and currency", async function () {
            await expect(token.connect(owner).updateName("Another Name")).to.emit(token, "NameChanged").withArgs("Another Name");
            await expect(token.connect(owner).updateSymbol("AN")).to.emit(token, "SymbolChanged").withArgs("AN");
            await expect(token.connect(owner).updateCurrency("GBP")).to.emit(token, "CurrencyChanged").withArgs("GBP");
        });
    });
});
