// SPDX-License-Identifier: MIT
pragma solidity ^0.8.6;

contract AdminStorage {
    /**
     * @notice Administrator for this contract
     */
    address public admin;

    /**
     * @notice Pending administrator for this contract
     */
    address public pendingAdmin;

    /**
     * @notice Active brains of this contract
     */
    address public implementation;

    /**
     * @notice Pending brains of this contract
     */
    address public pendingImplementation;
}
