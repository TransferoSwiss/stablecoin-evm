// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.25;

/**
 * @title AbstractTokenV2
 * @notice Abstract contract defining the interface required by EIP2612 and EIP3009
 * @dev TokenV2_1 already implements these methods, so TokenV2_2 satisfies this interface through inheritance
 */
abstract contract AbstractTokenV2 {
    /**
     * @dev Internal function to set approval
     */
    function _approve(
        address owner,
        address spender,
        uint256 value
    ) internal virtual;

    /**
     * @dev Internal function to execute transfer
     */
    function _transfer(
        address from,
        address to,
        uint256 value
    ) internal virtual;
}
