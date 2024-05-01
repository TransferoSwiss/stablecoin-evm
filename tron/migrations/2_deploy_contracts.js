const BRZToken = artifacts.require("BRZToken");
const AdminStorage = artifacts.require("AdminStorage");
const AdminProxy = artifacts.require("AdminProxy");
const BRZProxy = artifacts.require("BRZProxy");

module.exports = function(deployer) {
    deployer.deploy(BRZToken).then(function() {
         return deployer.deploy(BRZProxy, BRZToken.address); 
    });
};
