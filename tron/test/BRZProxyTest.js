const BRZToken = artifacts.require("BRZToken");
const BRZProxy = artifacts.require("BRZProxy");

contract("BRZProxy", accounts => {
    let tokenImplementation;
    let proxy;
    let tokenThroughProxy;

    const owner = accounts[0];

    before(async () => {
        // Deploy the implementation contract
        tokenImplementation = await BRZToken.new();

        // Deploy the proxy with the address of the implementation
        proxy = await BRZProxy.new(tokenImplementation.address);

        // Treat the proxy as if it were the token implementation
        tokenThroughProxy = await BRZToken.at(proxy.address);
    });

    describe("Initial deployment", function() {
        it("proxy should point to the correct implementation", async () => {
            const currentImplementation = await proxy.implementation();
            assert.equal(currentImplementation, tokenImplementation.address, "Implementation address in proxy should match the deployed one.");
        });
    });

    describe("Functionality through proxy", function() {
        it("should have the same total supply as the implementation", async () => {
            const supplyProxy = await tokenThroughProxy.totalSupply();
            const supplyImplementation = await tokenImplementation.totalSupply();

            assert.equal(supplyProxy.toString(), supplyImplementation.toString(), "Total supply should match through the proxy.");
        });

        it("should allow transfer of tokens via the proxy", async () => {
            const recipient = accounts[1];
            await tokenThroughProxy.transfer(recipient, 1000, { from: owner });

            const balance = await tokenThroughProxy.balanceOf(recipient);
            assert.equal(balance.toString(), '1000', "Recipient should have received tokens through the proxy.");
        });
    });

    describe("Upgradability", function() {
        it("should be able to upgrade to a new implementation", async () => {
            const newImplementation = await BRZToken.new();
            await proxy.setImplementation(newImplementation.address, { from: owner });

            const currentImplementation = await proxy.implementation();
            assert.equal(currentImplementation, newImplementation.address, "Proxy should point to the new implementation.");
        });
    });
});
