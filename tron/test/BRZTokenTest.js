const BRZToken = artifacts.require("BRZToken");

contract("BRZToken", accounts => {
    let token;
    const owner = accounts[0];
    const recipient = accounts[1];

    before(async () => {
        token = await BRZToken.deployed();
    });

    describe("Token attributes", function() {
        it("has the correct name", async () => {
            const name = await token.name();
            assert.equal(name, "BRZ Token", "Name should be BRZ Token");
        });

        it("has the correct symbol", async () => {
            const symbol = await token.symbol();
            assert.equal(symbol, "BRZ", "Symbol should be BRZ");
        });

        it("has the correct decimals", async () => {
            const decimals = await token.decimals();
            assert.equal(decimals.toNumber(), 18, "Decimals should be 18");
        });

        it("has the correct total supply", async () => {
            const totalSupply = await token.totalSupply();
            assert.equal(totalSupply.toString(), '1000000000000000000000000', "Total supply should be 1,000,000 * 10**18");
        });
    });

    describe("BRZ Token transfers", function() {
        it("allocates the initial supply to the owner", async () => {
            const ownerBalance = await token.balanceOf(owner);
            assert.equal(ownerBalance.toString(), '1000000000000000000000000', "Initial supply should be allocated to the owner");
        });

        it("transfers token ownership", async () => {
            await token.transfer(recipient, '1000000000000000000', { from: owner });
            const recipientBalance = await token.balanceOf(recipient);
            assert.equal(recipientBalance.toString(), '1000000000000000000', "Recipient should receive the tokens");
        });
    });
});