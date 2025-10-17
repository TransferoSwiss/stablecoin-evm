import { expect } from "chai";
import { ethers, upgrades } from "hardhat";
import { Signer } from "ethers";
import { TokenV2_2 } from "../../src/types";

describe("Token Upgrade", function () {

    describe("Upgrade from TokenV2_1 to TokenV2_2", function () {
        let tokenV2_2: TokenV2_2;
        let deployer: Signer, owner: Signer, masterMinter: Signer, pauser: Signer, blacklister: Signer;
        let minter1: Signer, minter2: Signer, nonMinter: Signer, recipient1: Signer, recipient2: Signer;
        let masterMinterAddress: string, pauserAddress: string, blacklisterAddress: string, ownerAddress: string;
        let deployerAddress: string, minter1Address: string, minter2Address: string, nonMinterAddress: string, recipient1Address: string, recipient2Address: string;
        let tokenV2_1ImplementationAddress: string, tokenV2_1ProxyAddress: string, tokenV2_1ProxyAdminAddress: string;

        beforeEach(async function () {
            [deployer, owner, masterMinter, pauser, blacklister, minter1, minter2, nonMinter, recipient1, recipient2] = await ethers.getSigners();
            ownerAddress = await owner.getAddress();
            masterMinterAddress = await masterMinter.getAddress();
            pauserAddress = await pauser.getAddress();
            blacklisterAddress = await blacklister.getAddress();

            deployerAddress = await deployer.getAddress();
            minter1Address = await minter1.getAddress();
            minter2Address = await minter2.getAddress();
            nonMinterAddress = await nonMinter.getAddress();
            recipient1Address = await recipient1.getAddress();
            recipient2Address = await recipient2.getAddress();

            const TokenV2_1Factory = await ethers.getContractFactory("TokenV2_1");

            const deployedToken = await upgrades.deployProxy(TokenV2_1Factory, [
                "Brazilian Digital Token", "BRZ", "BRL", 18, masterMinterAddress, pauserAddress, blacklisterAddress, ownerAddress
            ]);
            const tokenV2_1 = await ethers.getContractAt("TokenV2_1", deployedToken.address);
            tokenV2_1ProxyAddress = deployedToken.address;
            tokenV2_1ProxyAdminAddress = await upgrades.erc1967.getAdminAddress(deployedToken.address);
            tokenV2_1ImplementationAddress = await upgrades.erc1967.getImplementationAddress(deployedToken.address);

            await tokenV2_1.connect(masterMinter).addMinter(minter1Address, ethers.utils.parseUnits("1000", 18));
            await tokenV2_1.connect(masterMinter).addMinter(minter2Address, ethers.utils.parseUnits("1000", 18));
            await tokenV2_1.connect(minter1).mint(recipient1Address, ethers.utils.parseUnits("200", 18));
            await tokenV2_1.connect(minter1).mint(recipient2Address, ethers.utils.parseUnits("300", 18));

            await tokenV2_1.connect(blacklister).blacklist(deployerAddress);
            await tokenV2_1.connect(blacklister).blacklist(nonMinterAddress);

            await tokenV2_1.connect(recipient1).approve(minter1Address, ethers.utils.parseUnits("1000", 18));
            await tokenV2_1.connect(recipient2).approve(minter2Address, ethers.utils.parseUnits("500", 18));

            const TokenV2_2Factory = await ethers.getContractFactory("TokenV2_2");
            const upgradedToken = await upgrades.upgradeProxy(deployedToken, TokenV2_2Factory);

            tokenV2_2 = await ethers.getContractAt("TokenV2_2", upgradedToken.address);

            // Initialize TokenV2_2
            await tokenV2_2.connect(owner).initializeV2_2();
        });

        describe("Contract Address", function () {
            it("Should maintain proxy address", async function () {
                expect(tokenV2_2.address).to.equal(tokenV2_1ProxyAddress);
            });

            it("Should change implementation address", async function () {
                expect(await upgrades.erc1967.getImplementationAddress(tokenV2_2.address))
                .to.not.equal(tokenV2_1ImplementationAddress);
            });

            it("Should maintain proxy admin address", async function () {
                expect(await upgrades.erc1967.getAdminAddress(tokenV2_2.address))
                .to.equal(tokenV2_1ProxyAdminAddress);
            });
        });

        describe("Token Metadata", function () {
            it("Should maintain token metadata", async function () {
                expect(await tokenV2_2.name()).to.equal("Brazilian Digital Token");
                expect(await tokenV2_2.symbol()).to.equal("BRZ");
                expect(await tokenV2_2.currency()).to.equal("BRL");
                expect(await tokenV2_2.decimals()).to.equal(18);
            });
        });

        describe("Balance", function () {
            it("Should maintain token balances", async function () {
                expect(await tokenV2_2.balanceOf(recipient1Address)).to.equal(ethers.utils.parseUnits("200", 18));
                expect(await tokenV2_2.balanceOf(recipient2Address)).to.equal(ethers.utils.parseUnits("300", 18));
            });

            it("Should maintain total supply", async function () {
                expect(await tokenV2_2.totalSupply()).to.equal(ethers.utils.parseUnits("500", 18));
            });
        });

        describe("Allowance", function () {
            it("Should maintain allowances", async function () {
                expect(await tokenV2_2.allowance(recipient1Address, minter1Address)).to.equal(ethers.utils.parseUnits("1000", 18));
                expect(await tokenV2_2.allowance(recipient2Address, minter2Address)).to.equal(ethers.utils.parseUnits("500", 18));
            });
        });

        describe("Minters", function () {
            it("Should maintain minters", async function () {
                expect(await tokenV2_2.isMinter(minter1Address)).to.be.true;
                expect(await tokenV2_2.isMinter(minter2Address)).to.be.true;
            });

            it("Should maintain minters allowance", async function () {
                expect(await tokenV2_2.minterAllowance(minter1Address)).to.equal(ethers.utils.parseUnits("500", 18));
                expect(await tokenV2_2.minterAllowance(minter2Address)).to.equal(ethers.utils.parseUnits("1000", 18));
            });
        });

        describe("Blacklister", function () {
            it("Should maintain blacklisted addresses", async function () {
                expect(await tokenV2_2.isBlacklisted(deployerAddress)).to.be.true;
                expect(await tokenV2_2.isBlacklisted(nonMinterAddress)).to.be.true;
            });
        });

        describe("Role Management", function () {
            it("Should maintain owner", async function () {
                expect(await tokenV2_2.owner()).to.equal(ownerAddress);
            });

            it("Should maintain master minter", async function () {
                expect(await tokenV2_2.masterMinter()).to.equal(masterMinterAddress);
            });

            it("Should maintain pauser", async function () {
                expect(await tokenV2_2.pauser()).to.equal(pauserAddress);
            });

            it("Should maintain blacklister", async function () {
                expect(await tokenV2_2.blacklister()).to.equal(blacklisterAddress);
            });
        });
    });
});
