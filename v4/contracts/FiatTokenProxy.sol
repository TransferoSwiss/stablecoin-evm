//SPDX-License-Identifier: Unlicensed
pragma solidity 0.8.17;

import "@openzeppelin/contracts/proxy/transparent/TransparentUpgradeableProxy.sol"; //proxy contract

///@title this is the PROXY contract -- this contract should not be modified, and does not need to be redeployed
///@dev this should be deployed second
contract FiatTokenProxy is TransparentUpgradeableProxy {

    ///@dev Proxy constructor, will link it to a logic contract and give this contract a Proxy admin
    ///@param _logic address of the security LOGIC contract
    ///@param admin_ address of the wallet that will be proxy admin to this contract
    constructor(
        address _logic,
        address admin_
    ) payable TransparentUpgradeableProxy(_logic, admin_, "") {}
}