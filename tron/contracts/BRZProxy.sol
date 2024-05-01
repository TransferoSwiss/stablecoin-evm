// SPDX-License-Identifier: MIT
pragma solidity 0.8.6;

import "./AdminProxy.sol";

contract BRZProxy is AdminProxy {
    constructor(address _implementation) {
        admin = msg.sender;
        implementation = _implementation;
    }
}
