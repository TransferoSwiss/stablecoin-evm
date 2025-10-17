import { expect } from "chai";
import { ethers, upgrades } from "hardhat";
import type { SignerWithAddress } from "@nomiclabs/hardhat-ethers/signers";
import type { BigNumberish } from "ethers";
import { TokenV2_2 } from "../src/types";

describe("TokenV2_2", function () {
    let token: TokenV2_2;
    let owner: SignerWithAddress, masterMinter: SignerWithAddress, pauser: SignerWithAddress, blacklister: SignerWithAddress, minter: SignerWithAddress;
    let alice: SignerWithAddress, bob: SignerWithAddress, charlie: SignerWithAddress;
    let ownerAddress: string, masterMinterAddress: string, pauserAddress: string, blacklisterAddress: string, minterAddress: string;
    let aliceAddress: string, bobAddress: string, charlieAddress: string;

    beforeEach(async function () {
        [owner, masterMinter, pauser, blacklister, minter, alice, bob, charlie] = await ethers.getSigners();

        ownerAddress = await owner.getAddress();
        masterMinterAddress = await masterMinter.getAddress();
        pauserAddress = await pauser.getAddress();
        blacklisterAddress = await blacklister.getAddress();
        minterAddress = await minter.getAddress();
        aliceAddress = await alice.getAddress();
        bobAddress = await bob.getAddress();
        charlieAddress = await charlie.getAddress();
    });

    async function deployToken(
        name = "Test Token",
        symbol = "TST",
        currency = "USD"
    ): Promise<TokenV2_2> {
        const TokenFactory = await ethers.getContractFactory("TokenV2_2");
        const deployedToken = await upgrades.deployProxy(TokenFactory, [
            name,
            symbol,
            currency,
            18,
            masterMinterAddress,
            pauserAddress,
            blacklisterAddress,
            ownerAddress
        ]);
        return ethers.getContractAt("TokenV2_2", deployedToken.address);
    }

    describe("Initialization and Domain Separator", function () {
        describe("Initialization", function () {
            beforeEach(async function () {
                token = await deployToken();
            });

            it("Should allow owner to initialize V2_2", async function () {
                await expect(token.connect(owner).initializeV2_2()).to.not.be.reverted;
            });

            it("Should prevent non-owner from initializing V2_2", async function () {
                await expect(token.connect(alice).initializeV2_2()).to.be.revertedWith("Ownable: caller is not the owner");
            });

            it("Should prevent double initialization", async function () {
                await token.connect(owner).initializeV2_2();

                await expect(token.connect(owner).initializeV2_2()).to.be.revertedWith("TokenV2_2: already initialized");
            });

            it("Should set domain separator during initialization", async function () {
                const separatorBefore = await token.DOMAIN_SEPARATOR();

                await token.connect(owner).initializeV2_2();

                const separatorAfter = await token.DOMAIN_SEPARATOR();
                expect(separatorAfter).to.equal(separatorBefore);
            });
        });

        describe("Version", function () {
            beforeEach(async function () {
                token = await deployToken();
                await token.connect(owner).initializeV2_2();
            });

            it("Should return correct version string", async function () {
                expect(await token.version()).to.equal("2");
            });
        });

        describe("Domain Separator", function () {
            beforeEach(async function () {
                token = await deployToken();
                await token.connect(owner).initializeV2_2();
            });

            it("Should return valid domain separator", async function () {
                const domainSeparator = await token.DOMAIN_SEPARATOR();
                expect(domainSeparator).to.not.equal(ethers.constants.HashZero);
            });

            it("Should match calculated EIP-712 domain separator", async function () {
                const name = await token.name();
                const version = await token.version();
                const chainId = (await ethers.provider.getNetwork()).chainId;
                const verifyingContract = token.address;

                const domain = {
                    name: name,
                    version: version,
                    chainId: chainId,
                    verifyingContract: verifyingContract
                };

                const calculatedSeparator = ethers.utils._TypedDataEncoder.hashDomain(domain);
                const contractSeparator = await token.DOMAIN_SEPARATOR();

                expect(contractSeparator).to.equal(calculatedSeparator);
            });

            it("Should use correct EIP-712 domain fields", async function () {
                const name = await token.name();
                const version = await token.version();
                const chainId = (await ethers.provider.getNetwork()).chainId;

                expect(name).to.equal("Test Token");
                expect(version).to.equal("2");
                expect(chainId).to.be.greaterThan(0);
            });

            it("Should be consistent across multiple calls", async function () {
                const separator1 = await token.DOMAIN_SEPARATOR();
                const separator2 = await token.DOMAIN_SEPARATOR();
                const separator3 = await token.DOMAIN_SEPARATOR();

                expect(separator1).to.equal(separator2);
                expect(separator2).to.equal(separator3);
            });
        });

        describe("EIP-712 Typed Data", function () {
            beforeEach(async function () {
                token = await deployToken("Brazilian Digital Token", "BRZ", "BRL");
                await token.connect(owner).initializeV2_2();
            });

            it("Should construct domain separator with correct name", async function () {
                const name = await token.name();
                const version = await token.version();
                const chainId = (await ethers.provider.getNetwork()).chainId;

                const domain = {
                    name: name,
                    version: version,
                    chainId: chainId,
                    verifyingContract: token.address
                };

                const calculatedSeparator = ethers.utils._TypedDataEncoder.hashDomain(domain);
                const contractSeparator = await token.DOMAIN_SEPARATOR();

                expect(contractSeparator).to.equal(calculatedSeparator);
                expect(name).to.equal("Brazilian Digital Token");
            });

            it("Should use version 2 in domain separator", async function () {
                const domain = {
                    name: await token.name(),
                    version: "2",
                    chainId: (await ethers.provider.getNetwork()).chainId,
                    verifyingContract: token.address
                };

                const calculatedSeparator = ethers.utils._TypedDataEncoder.hashDomain(domain);
                const contractSeparator = await token.DOMAIN_SEPARATOR();

                expect(await token.version()).to.equal("2");
                expect(contractSeparator).to.equal(calculatedSeparator);
            });
        });

        describe("Token Name Updates", function () {
            beforeEach(async function () {
                token = await deployToken();
                await token.connect(owner).initializeV2_2();
            });

            it("Should update domain separator after name change", async function () {
                const separatorBefore = await token.DOMAIN_SEPARATOR();

                await token.connect(owner).updateName("New Token Name");

                const separatorAfter = await token.DOMAIN_SEPARATOR();
                expect(separatorAfter).to.not.equal(separatorBefore);
            });

            it("Should have correct domain separator after name update", async function () {
                await token.connect(owner).updateName("Updated Token");

                const domain = {
                    name: "Updated Token",
                    version: "2",
                    chainId: (await ethers.provider.getNetwork()).chainId,
                    verifyingContract: token.address
                };

                const calculatedSeparator = ethers.utils._TypedDataEncoder.hashDomain(domain);
                const contractSeparator = await token.DOMAIN_SEPARATOR();

                expect(contractSeparator).to.equal(calculatedSeparator);
            });
        });

        describe("Multi-token scenarios", function () {
            it("Should have different domain separators for different tokens", async function () {
                const token1 = await deployToken("Token One", "TK1", "USD");
                await token1.connect(owner).initializeV2_2();

                const token2 = await deployToken("Token Two", "TK2", "EUR");
                await token2.connect(owner).initializeV2_2();

                const separator1 = await token1.DOMAIN_SEPARATOR();
                const separator2 = await token2.DOMAIN_SEPARATOR();

                expect(separator1).to.not.equal(separator2);
            });

            it("Should have different domain separators due to different addresses", async function () {
                const token1 = await deployToken("Same Token", "SAME", "USD");
                await token1.connect(owner).initializeV2_2();

                const token2 = await deployToken("Same Token", "SAME", "USD");
                await token2.connect(owner).initializeV2_2();

                const separator1 = await token1.DOMAIN_SEPARATOR();
                const separator2 = await token2.DOMAIN_SEPARATOR();

                expect(separator1).to.not.equal(separator2);
            });
        });

        describe("Integration with EIP-2612 and EIP-3009", function () {
            beforeEach(async function () {
                token = await deployToken();
                await token.connect(owner).initializeV2_2();
            });

            it("Should have nonces function for EIP-2612", async function () {
                expect(await token.nonces(aliceAddress)).to.equal(0);
            });

            it("Should have authorizationState function for EIP-3009", async function () {
                const nonce = ethers.utils.hexlify(ethers.utils.randomBytes(32));
                expect(await token.authorizationState(aliceAddress, nonce)).to.be.false;
            });

            it("Should expose DOMAIN_SEPARATOR for off-chain signature generation", async function () {
                const domain = {
                    name: await token.name(),
                    version: await token.version(),
                    chainId: (await ethers.provider.getNetwork()).chainId,
                    verifyingContract: token.address
                };

                const calculatedSeparator = ethers.utils._TypedDataEncoder.hashDomain(domain);
                expect(await token.DOMAIN_SEPARATOR()).to.equal(calculatedSeparator);
            });
        });
    });

    describe("EIP-2612 Permit", function () {
        let chainId: number;
        let domainSeparator: string;

        beforeEach(async function () {
            token = await deployToken();
            await token.connect(owner).initializeV2_2();

            chainId = (await ethers.provider.getNetwork()).chainId;

            const domain = {
                name: await token.name(),
                version: await token.version(),
                chainId: chainId,
                verifyingContract: token.address
            };

            domainSeparator = ethers.utils._TypedDataEncoder.hashDomain(domain);
        });

        async function signPermit(
            signer: SignerWithAddress,
            ownerAddr: string,
            spenderAddr: string,
            value: string,
            nonce: number,
            deadline: BigNumberish
        ) {
            const domain = {
                name: await token.name(),
                version: await token.version(),
                chainId: chainId,
                verifyingContract: token.address
            };

            const types = {
                Permit: [
                    { name: "owner", type: "address" },
                    { name: "spender", type: "address" },
                    { name: "value", type: "uint256" },
                    { name: "nonce", type: "uint256" },
                    { name: "deadline", type: "uint256" }
                ]
            };

            const message = {
                owner: ownerAddr,
                spender: spenderAddr,
                value: value,
                nonce: nonce,
                deadline: deadline
            };

            return signer._signTypedData(domain, types, message);
        }

        describe("Initialization", function () {
            it("Should return correct version", async function () {
                expect(await token.version()).to.equal("2");
            });

            it("Should have correct domain separator", async function () {
                expect(await token.DOMAIN_SEPARATOR()).to.equal(domainSeparator);
            });
        });

        describe("Permit with packed signature", function () {
            it("Should allow valid permit with packed signature", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const signature = await signPermit(alice, aliceAddress, bobAddress, value.toString(), 0, ethers.constants.MaxUint256);

                await token["permit(address,address,uint256,uint256,bytes)"](aliceAddress, bobAddress, value, ethers.constants.MaxUint256, signature);

                expect(await token.allowance(aliceAddress, bobAddress)).to.equal(value);
            });

            it("Should increment nonce after successful permit", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const signature = await signPermit(alice, aliceAddress, bobAddress, value.toString(), 0, ethers.constants.MaxUint256);

                expect(await token.nonces(aliceAddress)).to.equal(0);
                await token["permit(address,address,uint256,uint256,bytes)"](aliceAddress, bobAddress, value, ethers.constants.MaxUint256, signature);
                expect(await token.nonces(aliceAddress)).to.equal(1);
            });

            it("Should allow multiple permits with increasing nonces", async function () {
                const deadline = ethers.constants.MaxUint256;
                const value1 = ethers.utils.parseUnits("100", 18);
                const sig1 = await signPermit(alice, aliceAddress, bobAddress, value1.toString(), 0, deadline);
                await token["permit(address,address,uint256,uint256,bytes)"](aliceAddress, bobAddress, value1, deadline, sig1);

                const value2 = ethers.utils.parseUnits("200", 18);
                const sig2 = await signPermit(alice, aliceAddress, charlieAddress, value2.toString(), 1, deadline);
                await token["permit(address,address,uint256,uint256,bytes)"](aliceAddress, charlieAddress, value2, deadline, sig2);

                expect(await token.allowance(aliceAddress, bobAddress)).to.equal(value1);
                expect(await token.allowance(aliceAddress, charlieAddress)).to.equal(value2);
            });

            it("Should emit Approval event on successful permit", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const signature = await signPermit(
                    alice,
                    aliceAddress,
                    bobAddress,
                    value.toString(),
                    0,
                    ethers.constants.MaxUint256
                );

                await expect(
                    token["permit(address,address,uint256,uint256,bytes)"](
                        aliceAddress,
                        bobAddress,
                        value,
                        ethers.constants.MaxUint256,
                        signature
                    )
                )
                    .to.emit(token, "Approval")
                    .withArgs(aliceAddress, bobAddress, value);
            });
        });

        describe("Permit with split signature", function () {
            it("Should allow valid permit with split signature (v, r, s)", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const signature = await signPermit(alice, aliceAddress, bobAddress, value.toString(), 0, ethers.constants.MaxUint256);
                const sig = ethers.utils.splitSignature(signature);

                await token["permit(address,address,uint256,uint256,uint8,bytes32,bytes32)"](
                    aliceAddress,
                    bobAddress,
                    value,
                    ethers.constants.MaxUint256,
                    sig.v,
                    sig.r,
                    sig.s
                );

                expect(await token.allowance(aliceAddress, bobAddress)).to.equal(value);
            });
        });

        describe("Deadline validation", function () {
            it("Should reject expired permit", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const currentBlock = await ethers.provider.getBlock("latest");
                const deadline = currentBlock.timestamp - 1;
                const signature = await signPermit(alice, aliceAddress, bobAddress, value.toString(), 0, deadline);

                await expect(
                    token["permit(address,address,uint256,uint256,bytes)"](aliceAddress, bobAddress, value, deadline, signature)
                ).to.be.revertedWith("FiatTokenV2: permit is expired");
            });

            it("Should allow permit at exact deadline", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const currentBlock = await ethers.provider.getBlock("latest");
                const deadline = currentBlock.timestamp + 100;
                const signature = await signPermit(alice, aliceAddress, bobAddress, value.toString(), 0, deadline);

                await token["permit(address,address,uint256,uint256,bytes)"](aliceAddress, bobAddress, value, deadline, signature);
                expect(await token.allowance(aliceAddress, bobAddress)).to.equal(value);
            });

            it("Should allow MaxUint256 as non-expiring deadline", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const signature = await signPermit(alice, aliceAddress, bobAddress, value.toString(), 0, ethers.constants.MaxUint256);

                await token["permit(address,address,uint256,uint256,bytes)"](aliceAddress, bobAddress, value, ethers.constants.MaxUint256, signature);
                expect(await token.allowance(aliceAddress, bobAddress)).to.equal(value);
            });
        });

        describe("Nonce validation", function () {
            it("Should reject permit with incorrect nonce", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const signature = await signPermit(alice, aliceAddress, bobAddress, value.toString(), 1, ethers.constants.MaxUint256);

                await expect(
                    token["permit(address,address,uint256,uint256,bytes)"](aliceAddress, bobAddress, value, ethers.constants.MaxUint256, signature)
                ).to.be.revertedWith("EIP2612: invalid signature");
            });

            it("Should reject replay of used permit", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const signature = await signPermit(alice, aliceAddress, bobAddress, value.toString(), 0, ethers.constants.MaxUint256);

                await token["permit(address,address,uint256,uint256,bytes)"](aliceAddress, bobAddress, value, ethers.constants.MaxUint256, signature);

                await expect(
                    token["permit(address,address,uint256,uint256,bytes)"](aliceAddress, bobAddress, value, ethers.constants.MaxUint256, signature)
                ).to.be.revertedWith("EIP2612: invalid signature");
            });
        });

        describe("Signature validation", function () {
            it("Should reject permit with invalid signature", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const signature = await signPermit(alice, bobAddress, aliceAddress, value.toString(), 0, ethers.constants.MaxUint256);

                await expect(
                    token["permit(address,address,uint256,uint256,bytes)"](bobAddress, aliceAddress, value, ethers.constants.MaxUint256, signature)
                ).to.be.revertedWith("EIP2612: invalid signature");
            });

            it("Should reject permit signed by wrong signer", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const signature = await signPermit(bob, aliceAddress, bobAddress, value.toString(), 0, ethers.constants.MaxUint256);

                await expect(
                    token["permit(address,address,uint256,uint256,bytes)"](aliceAddress, bobAddress, value, ethers.constants.MaxUint256, signature)
                ).to.be.revertedWith("EIP2612: invalid signature");
            });

            it("Should reject permit with modified value", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const modifiedValue = ethers.utils.parseUnits("200", 18);
                const signature = await signPermit(alice, aliceAddress, bobAddress, value.toString(), 0, ethers.constants.MaxUint256);

                await expect(
                    token["permit(address,address,uint256,uint256,bytes)"](aliceAddress, bobAddress, modifiedValue, ethers.constants.MaxUint256, signature)
                ).to.be.revertedWith("EIP2612: invalid signature");
            });
        });

        describe("Blacklist integration", function () {
            it("Should reject permit if owner is blacklisted", async function () {
                await token.connect(blacklister).blacklist(aliceAddress);
                const value = ethers.utils.parseUnits("100", 18);
                const signature = await signPermit(alice, aliceAddress, bobAddress, value.toString(), 0, ethers.constants.MaxUint256);

                await expect(
                    token["permit(address,address,uint256,uint256,bytes)"](aliceAddress, bobAddress, value, ethers.constants.MaxUint256, signature)
                ).to.be.revertedWith("blacklisted");
            });

            it("Should reject permit if spender is blacklisted", async function () {
                await token.connect(blacklister).blacklist(bobAddress);
                const value = ethers.utils.parseUnits("100", 18);
                const signature = await signPermit(alice, aliceAddress, bobAddress, value.toString(), 0, ethers.constants.MaxUint256);

                await expect(
                    token["permit(address,address,uint256,uint256,bytes)"](aliceAddress, bobAddress, value, ethers.constants.MaxUint256, signature)
                ).to.be.revertedWith("blacklisted");
            });
        });

        describe("Pause integration", function () {
            it("Should reject permit when contract is paused", async function () {
                await token.connect(pauser).pause();

                const value = ethers.utils.parseUnits("100", 18);
                const signature = await signPermit(alice, aliceAddress, bobAddress, value.toString(), 0, ethers.constants.MaxUint256);

                await expect(
                    token["permit(address,address,uint256,uint256,bytes)"](aliceAddress, bobAddress, value, ethers.constants.MaxUint256, signature)
                ).to.be.revertedWith("Pausable: paused");
            });

            it("Should allow permit after unpausing", async function () {
                await token.connect(pauser).pause();
                await token.connect(pauser).unpause();

                const value = ethers.utils.parseUnits("100", 18);
                const signature = await signPermit(alice, aliceAddress, bobAddress, value.toString(), 0, ethers.constants.MaxUint256);

                await token["permit(address,address,uint256,uint256,bytes)"](aliceAddress, bobAddress, value, ethers.constants.MaxUint256, signature);
                expect(await token.allowance(aliceAddress, bobAddress)).to.equal(value);
            });
        });

        describe("Edge cases", function () {
            it("Should allow zero value permit", async function () {
                const value = ethers.BigNumber.from(0);
                const signature = await signPermit(alice, aliceAddress, bobAddress, value.toString(), 0, ethers.constants.MaxUint256);

                await token["permit(address,address,uint256,uint256,bytes)"](aliceAddress, bobAddress, value, ethers.constants.MaxUint256, signature);
                expect(await token.allowance(aliceAddress, bobAddress)).to.equal(value);
            });

            it("Should allow maximum value permit", async function () {
                const value = ethers.constants.MaxUint256;
                const signature = await signPermit(alice, aliceAddress, bobAddress, value.toString(), 0, ethers.constants.MaxUint256);

                await token["permit(address,address,uint256,uint256,bytes)"](aliceAddress, bobAddress, value, ethers.constants.MaxUint256, signature);
                expect(await token.allowance(aliceAddress, bobAddress)).to.equal(value);
            });

            it("Should allow owner and spender to be the same address", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const signature = await signPermit(alice, aliceAddress, aliceAddress, value.toString(), 0, ethers.constants.MaxUint256);

                await token["permit(address,address,uint256,uint256,bytes)"](aliceAddress, aliceAddress, value, ethers.constants.MaxUint256, signature);
                expect(await token.allowance(aliceAddress, aliceAddress)).to.equal(value);
            });

            it("Should update allowance if permit is called multiple times for same spender", async function () {
                const deadline = ethers.constants.MaxUint256;
                const value1 = ethers.utils.parseUnits("100", 18);
                const sig1 = await signPermit(alice, aliceAddress, bobAddress, value1.toString(), 0, deadline);
                await token["permit(address,address,uint256,uint256,bytes)"](aliceAddress, bobAddress, value1, deadline, sig1);

                const value2 = ethers.utils.parseUnits("200", 18);
                const sig2 = await signPermit(alice, aliceAddress, bobAddress, value2.toString(), 1, deadline);
                await token["permit(address,address,uint256,uint256,bytes)"](aliceAddress, bobAddress, value2, deadline, sig2);

                expect(await token.allowance(aliceAddress, bobAddress)).to.equal(value2);
            });
        });
    });

    describe("EIP-3009 Transfer Authorization", function () {
        let chainId: number;

        beforeEach(async function () {
            token = await deployToken();
            await token.connect(owner).initializeV2_2();

            await token.connect(masterMinter).addMinter(minterAddress, ethers.utils.parseUnits("10000", 18));
            await token.connect(minter).mint(aliceAddress, ethers.utils.parseUnits("1000", 18));

            chainId = (await ethers.provider.getNetwork()).chainId;
        });

        function generateNonce(): string {
            return ethers.utils.hexlify(ethers.utils.randomBytes(32));
        }

        async function signTransferAuthorization(
            signer: SignerWithAddress,
            from: string,
            to: string,
            value: string,
            validAfter: BigNumberish,
            validBefore: BigNumberish,
            nonce: string
        ) {
            const domain = {
                name: await token.name(),
                version: await token.version(),
                chainId: chainId,
                verifyingContract: token.address
            };

            const types = {
                TransferWithAuthorization: [
                    { name: "from", type: "address" },
                    { name: "to", type: "address" },
                    { name: "value", type: "uint256" },
                    { name: "validAfter", type: "uint256" },
                    { name: "validBefore", type: "uint256" },
                    { name: "nonce", type: "bytes32" }
                ]
            };

            const message = {
                from: from,
                to: to,
                value: value,
                validAfter: validAfter,
                validBefore: validBefore,
                nonce: nonce
            };

            return signer._signTypedData(domain, types, message);
        }

        async function signReceiveAuthorization(
            signer: SignerWithAddress,
            from: string,
            to: string,
            value: string,
            validAfter: BigNumberish,
            validBefore: BigNumberish,
            nonce: string
        ) {
            const domain = {
                name: await token.name(),
                version: await token.version(),
                chainId: chainId,
                verifyingContract: token.address
            };

            const types = {
                ReceiveWithAuthorization: [
                    { name: "from", type: "address" },
                    { name: "to", type: "address" },
                    { name: "value", type: "uint256" },
                    { name: "validAfter", type: "uint256" },
                    { name: "validBefore", type: "uint256" },
                    { name: "nonce", type: "bytes32" }
                ]
            };

            const message = {
                from: from,
                to: to,
                value: value,
                validAfter: validAfter,
                validBefore: validBefore,
                nonce: nonce
            };

            return signer._signTypedData(domain, types, message);
        }

        async function signCancelAuthorization(
            signer: SignerWithAddress,
            authorizer: string,
            nonce: string
        ) {
            const domain = {
                name: await token.name(),
                version: await token.version(),
                chainId: chainId,
                verifyingContract: token.address
            };

            const types = {
                CancelAuthorization: [
                    { name: "authorizer", type: "address" },
                    { name: "nonce", type: "bytes32" }
                ]
            };

            const message = {
                authorizer: authorizer,
                nonce: nonce
            };

            return signer._signTypedData(domain, types, message);
        }

        describe("TransferWithAuthorization", function () {
            it("Should allow valid transfer with authorization", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const nonce = generateNonce();
                const signature = await signTransferAuthorization(
                    alice,
                    aliceAddress,
                    bobAddress,
                    value.toString(),
                    0,
                    ethers.constants.MaxUint256,
                    nonce
                );

                const initialAliceBalance = await token.balanceOf(aliceAddress);
                const initialBobBalance = await token.balanceOf(bobAddress);

                await token["transferWithAuthorization(address,address,uint256,uint256,uint256,bytes32,bytes)"](
                    aliceAddress,
                    bobAddress,
                    value,
                    0,
                    ethers.constants.MaxUint256,
                    nonce,
                    signature
                );

                expect(await token.balanceOf(aliceAddress)).to.equal(initialAliceBalance.sub(value));
                expect(await token.balanceOf(bobAddress)).to.equal(initialBobBalance.add(value));
            });

            it("Should mark nonce as used after transfer", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const nonce = generateNonce();
                const signature = await signTransferAuthorization(
                    alice,
                    aliceAddress,
                    bobAddress,
                    value.toString(),
                    0,
                    ethers.constants.MaxUint256,
                    nonce
                );

                expect(await token.authorizationState(aliceAddress, nonce)).to.be.false;

                await token["transferWithAuthorization(address,address,uint256,uint256,uint256,bytes32,bytes)"](
                    aliceAddress,
                    bobAddress,
                    value,
                    0,
                    ethers.constants.MaxUint256,
                    nonce,
                    signature
                );

                expect(await token.authorizationState(aliceAddress, nonce)).to.be.true;
            });

            it("Should emit Transfer and AuthorizationUsed events", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const nonce = generateNonce();
                const signature = await signTransferAuthorization(
                    alice,
                    aliceAddress,
                    bobAddress,
                    value.toString(),
                    0,
                    ethers.constants.MaxUint256,
                    nonce
                );

                await expect(
                    token["transferWithAuthorization(address,address,uint256,uint256,uint256,bytes32,bytes)"](
                        aliceAddress,
                        bobAddress,
                        value,
                        0,
                        ethers.constants.MaxUint256,
                        nonce,
                        signature
                    )
                )
                    .to.emit(token, "Transfer")
                    .withArgs(aliceAddress, bobAddress, value)
                    .and.to.emit(token, "AuthorizationUsed")
                    .withArgs(aliceAddress, nonce);
            });

            it("Should reject replay of used authorization", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const nonce = generateNonce();
                const signature = await signTransferAuthorization(
                    alice,
                    aliceAddress,
                    bobAddress,
                    value.toString(),
                    0,
                    ethers.constants.MaxUint256,
                    nonce
                );

                await token["transferWithAuthorization(address,address,uint256,uint256,uint256,bytes32,bytes)"](
                    aliceAddress,
                    bobAddress,
                    value,
                    0,
                    ethers.constants.MaxUint256,
                    nonce,
                    signature
                );

                await expect(
                    token["transferWithAuthorization(address,address,uint256,uint256,uint256,bytes32,bytes)"](
                        aliceAddress,
                        bobAddress,
                        value,
                        0,
                        ethers.constants.MaxUint256,
                        nonce,
                        signature
                    )
                ).to.be.revertedWith("FiatTokenV2: authorization is used or canceled");
            });

            it("Should allow split signature version", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const nonce = generateNonce();
                const signature = await signTransferAuthorization(
                    alice,
                    aliceAddress,
                    bobAddress,
                    value.toString(),
                    0,
                    ethers.constants.MaxUint256,
                    nonce
                );
                const sig = ethers.utils.splitSignature(signature);

                await token["transferWithAuthorization(address,address,uint256,uint256,uint256,bytes32,uint8,bytes32,bytes32)"](
                    aliceAddress,
                    bobAddress,
                    value,
                    0,
                    ethers.constants.MaxUint256,
                    nonce,
                    sig.v,
                    sig.r,
                    sig.s
                );

                expect(await token.authorizationState(aliceAddress, nonce)).to.be.true;
            });
        });

        describe("Time window validation", function () {
            it("Should reject transfer before validAfter time", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const nonce = generateNonce();
                const currentBlock = await ethers.provider.getBlock("latest");
                const validAfter = currentBlock.timestamp + 1000;
                const validBefore = currentBlock.timestamp + 2000;
                const signature = await signTransferAuthorization(
                    alice,
                    aliceAddress,
                    bobAddress,
                    value.toString(),
                    validAfter,
                    validBefore,
                    nonce
                );

                await expect(
                    token["transferWithAuthorization(address,address,uint256,uint256,uint256,bytes32,bytes)"](
                        aliceAddress,
                        bobAddress,
                        value,
                        validAfter,
                        validBefore,
                        nonce,
                        signature
                    )
                ).to.be.revertedWith("FiatTokenV2: authorization is not yet valid");
            });

            it("Should reject transfer after validBefore time", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const nonce = generateNonce();
                const currentBlock = await ethers.provider.getBlock("latest");
                const validBefore = currentBlock.timestamp - 1;
                const signature = await signTransferAuthorization(
                    alice,
                    aliceAddress,
                    bobAddress,
                    value.toString(),
                    0,
                    validBefore,
                    nonce
                );

                await expect(
                    token["transferWithAuthorization(address,address,uint256,uint256,uint256,bytes32,bytes)"](
                        aliceAddress,
                        bobAddress,
                        value,
                        0,
                        validBefore,
                        nonce,
                        signature
                    )
                ).to.be.revertedWith("FiatTokenV2: authorization is expired");
            });

            it("Should allow transfer within time window", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const nonce = generateNonce();
                const currentBlock = await ethers.provider.getBlock("latest");
                const validAfter = currentBlock.timestamp;
                const validBefore = currentBlock.timestamp + 1000;
                const signature = await signTransferAuthorization(
                    alice,
                    aliceAddress,
                    bobAddress,
                    value.toString(),
                    validAfter,
                    validBefore,
                    nonce
                );

                await token["transferWithAuthorization(address,address,uint256,uint256,uint256,bytes32,bytes)"](
                    aliceAddress,
                    bobAddress,
                    value,
                    validAfter,
                    validBefore,
                    nonce,
                    signature
                );

                expect(await token.authorizationState(aliceAddress, nonce)).to.be.true;
            });
        });

        describe("ReceiveWithAuthorization", function () {
            it("Should allow valid receive when caller is payee", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const nonce = generateNonce();
                const signature = await signReceiveAuthorization(
                    alice,
                    aliceAddress,
                    bobAddress,
                    value.toString(),
                    0,
                    ethers.constants.MaxUint256,
                    nonce
                );

                const initialAliceBalance = await token.balanceOf(aliceAddress);
                const initialBobBalance = await token.balanceOf(bobAddress);

                await token.connect(bob)["receiveWithAuthorization(address,address,uint256,uint256,uint256,bytes32,bytes)"](
                    aliceAddress,
                    bobAddress,
                    value,
                    0,
                    ethers.constants.MaxUint256,
                    nonce,
                    signature
                );

                expect(await token.balanceOf(aliceAddress)).to.equal(initialAliceBalance.sub(value));
                expect(await token.balanceOf(bobAddress)).to.equal(initialBobBalance.add(value));
            });

            it("Should reject receive when caller is not payee", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const nonce = generateNonce();
                const signature = await signReceiveAuthorization(
                    alice,
                    aliceAddress,
                    bobAddress,
                    value.toString(),
                    0,
                    ethers.constants.MaxUint256,
                    nonce
                );

                await expect(
                    token.connect(charlie)["receiveWithAuthorization(address,address,uint256,uint256,uint256,bytes32,bytes)"](
                        aliceAddress,
                        bobAddress,
                        value,
                        0,
                        ethers.constants.MaxUint256,
                        nonce,
                        signature
                    )
                ).to.be.revertedWith("FiatTokenV2: caller must be the payee");
            });

            it("Should emit Transfer and AuthorizationUsed events", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const nonce = generateNonce();
                const signature = await signReceiveAuthorization(
                    alice,
                    aliceAddress,
                    bobAddress,
                    value.toString(),
                    0,
                    ethers.constants.MaxUint256,
                    nonce
                );

                await expect(
                    token.connect(bob)["receiveWithAuthorization(address,address,uint256,uint256,uint256,bytes32,bytes)"](
                        aliceAddress,
                        bobAddress,
                        value,
                        0,
                        ethers.constants.MaxUint256,
                        nonce,
                        signature
                    )
                )
                    .to.emit(token, "Transfer")
                    .withArgs(aliceAddress, bobAddress, value)
                    .and.to.emit(token, "AuthorizationUsed")
                    .withArgs(aliceAddress, nonce);
            });

            it("Should allow split signature version", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const nonce = generateNonce();
                const signature = await signReceiveAuthorization(
                    alice,
                    aliceAddress,
                    bobAddress,
                    value.toString(),
                    0,
                    ethers.constants.MaxUint256,
                    nonce
                );
                const sig = ethers.utils.splitSignature(signature);

                await token.connect(bob)["receiveWithAuthorization(address,address,uint256,uint256,uint256,bytes32,uint8,bytes32,bytes32)"](
                    aliceAddress,
                    bobAddress,
                    value,
                    0,
                    ethers.constants.MaxUint256,
                    nonce,
                    sig.v,
                    sig.r,
                    sig.s
                );

                expect(await token.authorizationState(aliceAddress, nonce)).to.be.true;
            });
        });

        describe("CancelAuthorization", function () {
            it("Should allow canceling unused authorization", async function () {
                const nonce = generateNonce();
                const signature = await signCancelAuthorization(alice, aliceAddress, nonce);

                expect(await token.authorizationState(aliceAddress, nonce)).to.be.false;

                await token["cancelAuthorization(address,bytes32,bytes)"](aliceAddress, nonce, signature);

                expect(await token.authorizationState(aliceAddress, nonce)).to.be.true;
            });

            it("Should emit AuthorizationCanceled event", async function () {
                const nonce = generateNonce();
                const signature = await signCancelAuthorization(alice, aliceAddress, nonce);

                await expect(token["cancelAuthorization(address,bytes32,bytes)"](aliceAddress, nonce, signature))
                    .to.emit(token, "AuthorizationCanceled")
                    .withArgs(aliceAddress, nonce);
            });

            it("Should prevent using canceled authorization", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const nonce = generateNonce();
                const cancelSig = await signCancelAuthorization(alice, aliceAddress, nonce);
                await token["cancelAuthorization(address,bytes32,bytes)"](aliceAddress, nonce, cancelSig);

                const transferSig = await signTransferAuthorization(
                    alice,
                    aliceAddress,
                    bobAddress,
                    value.toString(),
                    0,
                    ethers.constants.MaxUint256,
                    nonce
                );

                await expect(
                    token["transferWithAuthorization(address,address,uint256,uint256,uint256,bytes32,bytes)"](
                        aliceAddress,
                        bobAddress,
                        value,
                        0,
                        ethers.constants.MaxUint256,
                        nonce,
                        transferSig
                    )
                ).to.be.revertedWith("FiatTokenV2: authorization is used or canceled");
            });

            it("Should reject canceling already used authorization", async function () {
                const nonce = generateNonce();
                const cancelSig1 = await signCancelAuthorization(alice, aliceAddress, nonce);
                await token["cancelAuthorization(address,bytes32,bytes)"](aliceAddress, nonce, cancelSig1);

                const cancelSig2 = await signCancelAuthorization(alice, aliceAddress, nonce);
                await expect(
                    token["cancelAuthorization(address,bytes32,bytes)"](aliceAddress, nonce, cancelSig2)
                ).to.be.revertedWith("FiatTokenV2: authorization is used or canceled");
            });

            it("Should allow split signature version", async function () {
                const nonce = generateNonce();
                const signature = await signCancelAuthorization(alice, aliceAddress, nonce);
                const sig = ethers.utils.splitSignature(signature);

                await token["cancelAuthorization(address,bytes32,uint8,bytes32,bytes32)"](
                    aliceAddress,
                    nonce,
                    sig.v,
                    sig.r,
                    sig.s
                );

                expect(await token.authorizationState(aliceAddress, nonce)).to.be.true;
            });
        });

        describe("Signature validation", function () {
            it("Should reject transfer with invalid signature", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const nonce = generateNonce();
                const signature = await signTransferAuthorization(
                    bob,
                    aliceAddress,
                    bobAddress,
                    value.toString(),
                    0,
                    ethers.constants.MaxUint256,
                    nonce
                );

                await expect(
                    token["transferWithAuthorization(address,address,uint256,uint256,uint256,bytes32,bytes)"](
                        aliceAddress,
                        bobAddress,
                        value,
                        0,
                        ethers.constants.MaxUint256,
                        nonce,
                        signature
                    )
                ).to.be.revertedWith("FiatTokenV2: invalid signature");
            });

            it("Should reject transfer with modified value", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const modifiedValue = ethers.utils.parseUnits("200", 18);
                const nonce = generateNonce();
                const signature = await signTransferAuthorization(
                    alice,
                    aliceAddress,
                    bobAddress,
                    value.toString(),
                    0,
                    ethers.constants.MaxUint256,
                    nonce
                );

                await expect(
                    token["transferWithAuthorization(address,address,uint256,uint256,uint256,bytes32,bytes)"](
                        aliceAddress,
                        bobAddress,
                        modifiedValue,
                        0,
                        ethers.constants.MaxUint256,
                        nonce,
                        signature
                    )
                ).to.be.revertedWith("FiatTokenV2: invalid signature");
            });
        });

        describe("Blacklist integration", function () {
            it("Should reject transfer if from is blacklisted", async function () {
                await token.connect(blacklister).blacklist(aliceAddress);
                const value = ethers.utils.parseUnits("100", 18);
                const nonce = generateNonce();
                const signature = await signTransferAuthorization(
                    alice,
                    aliceAddress,
                    bobAddress,
                    value.toString(),
                    0,
                    ethers.constants.MaxUint256,
                    nonce
                );

                await expect(
                    token["transferWithAuthorization(address,address,uint256,uint256,uint256,bytes32,bytes)"](
                        aliceAddress,
                        bobAddress,
                        value,
                        0,
                        ethers.constants.MaxUint256,
                        nonce,
                        signature
                    )
                ).to.be.revertedWith("blacklisted");
            });

            it("Should reject transfer if to is blacklisted", async function () {
                await token.connect(blacklister).blacklist(bobAddress);
                const value = ethers.utils.parseUnits("100", 18);
                const nonce = generateNonce();
                const signature = await signTransferAuthorization(
                    alice,
                    aliceAddress,
                    bobAddress,
                    value.toString(),
                    0,
                    ethers.constants.MaxUint256,
                    nonce
                );

                await expect(
                    token["transferWithAuthorization(address,address,uint256,uint256,uint256,bytes32,bytes)"](
                        aliceAddress,
                        bobAddress,
                        value,
                        0,
                        ethers.constants.MaxUint256,
                        nonce,
                        signature
                    )
                ).to.be.revertedWith("blacklisted");
            });
        });

        describe("Pause integration", function () {
            it("Should reject transfer when contract is paused", async function () {
                await token.connect(pauser).pause();

                const value = ethers.utils.parseUnits("100", 18);
                const nonce = generateNonce();
                const signature = await signTransferAuthorization(
                    alice,
                    aliceAddress,
                    bobAddress,
                    value.toString(),
                    0,
                    ethers.constants.MaxUint256,
                    nonce
                );

                await expect(
                    token["transferWithAuthorization(address,address,uint256,uint256,uint256,bytes32,bytes)"](
                        aliceAddress,
                        bobAddress,
                        value,
                        0,
                        ethers.constants.MaxUint256,
                        nonce,
                        signature
                    )
                ).to.be.revertedWith("Pausable: paused");
            });

            it("Should reject cancel when contract is paused", async function () {
                await token.connect(pauser).pause();

                const nonce = generateNonce();
                const signature = await signCancelAuthorization(alice, aliceAddress, nonce);

                await expect(
                    token["cancelAuthorization(address,bytes32,bytes)"](aliceAddress, nonce, signature)
                ).to.be.revertedWith("Pausable: paused");
            });
        });

        describe("Edge cases", function () {
            it("Should allow zero value transfer", async function () {
                const value = ethers.BigNumber.from(0);
                const nonce = generateNonce();
                const signature = await signTransferAuthorization(
                    alice,
                    aliceAddress,
                    bobAddress,
                    value.toString(),
                    0,
                    ethers.constants.MaxUint256,
                    nonce
                );

                await token["transferWithAuthorization(address,address,uint256,uint256,uint256,bytes32,bytes)"](
                    aliceAddress,
                    bobAddress,
                    value,
                    0,
                    ethers.constants.MaxUint256,
                    nonce,
                    signature
                );

                expect(await token.authorizationState(aliceAddress, nonce)).to.be.true;
            });

            it("Should allow from and to to be the same address", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const nonce = generateNonce();
                const signature = await signTransferAuthorization(
                    alice,
                    aliceAddress,
                    aliceAddress,
                    value.toString(),
                    0,
                    ethers.constants.MaxUint256,
                    nonce
                );

                await token["transferWithAuthorization(address,address,uint256,uint256,uint256,bytes32,bytes)"](
                    aliceAddress,
                    aliceAddress,
                    value,
                    0,
                    ethers.constants.MaxUint256,
                    nonce,
                    signature
                );

                expect(await token.authorizationState(aliceAddress, nonce)).to.be.true;
            });

            it("Should reject transfer with insufficient balance", async function () {
                const value = ethers.utils.parseUnits("10000", 18);
                const nonce = generateNonce();
                const signature = await signTransferAuthorization(
                    alice,
                    aliceAddress,
                    bobAddress,
                    value.toString(),
                    0,
                    ethers.constants.MaxUint256,
                    nonce
                );

                await expect(
                    token["transferWithAuthorization(address,address,uint256,uint256,uint256,bytes32,bytes)"](
                        aliceAddress,
                        bobAddress,
                        value,
                        0,
                        ethers.constants.MaxUint256,
                        nonce,
                        signature
                    )
                ).to.be.revertedWith("ERC20: transfer amount exceeds balance");
            });

            it("Should allow same nonce for different authorizers", async function () {
                const value = ethers.utils.parseUnits("100", 18);
                const nonce = generateNonce();

                const sig1 = await signTransferAuthorization(
                    alice,
                    aliceAddress,
                    charlieAddress,
                    value.toString(),
                    0,
                    ethers.constants.MaxUint256,
                    nonce
                );
                await token["transferWithAuthorization(address,address,uint256,uint256,uint256,bytes32,bytes)"](
                    aliceAddress,
                    charlieAddress,
                    value,
                    0,
                    ethers.constants.MaxUint256,
                    nonce,
                    sig1
                );

                await token.connect(minter).mint(bobAddress, ethers.utils.parseUnits("1000", 18));

                const sig2 = await signTransferAuthorization(
                    bob,
                    bobAddress,
                    charlieAddress,
                    value.toString(),
                    0,
                    ethers.constants.MaxUint256,
                    nonce
                );
                await token["transferWithAuthorization(address,address,uint256,uint256,uint256,bytes32,bytes)"](
                    bobAddress,
                    charlieAddress,
                    value,
                    0,
                    ethers.constants.MaxUint256,
                    nonce,
                    sig2
                );

                expect(await token.authorizationState(aliceAddress, nonce)).to.be.true;
                expect(await token.authorizationState(bobAddress, nonce)).to.be.true;
            });
        });
    });
});
