// SPDX-License-Identifier: MIT
pragma solidity 0.8.6;

import "./AdminStorage.sol";

abstract contract AdminProxy is AdminStorage {
    event NewPendingImplementation(address oldPendingImplementation, address newPendingImplementation);
    event NewImplementation(address oldImplementation, address newImplementation);
    event NewPendingAdmin(address oldPendingAdmin, address newPendingAdmin);
    event NewAdmin(address oldAdmin, address newAdmin);

    // Log event for the fallback function
    event FallbackReceived(address sender, uint256 amount);

    // Log event for the receive function
    event Received(address sender, uint256 amount);

    fallback() external payable {
        // Emit an event when fallback function is called with ether
        emit FallbackReceived(msg.sender, msg.value);

        (bool success, ) = implementation.delegatecall(msg.data);
        assembly {
            let free_mem_ptr := mload(0x40)
            let size := returndatasize()
            returndatacopy(free_mem_ptr, 0, size)

            switch success
            case 0 { revert(free_mem_ptr, size) }
            default { return(free_mem_ptr, size) }
        }
    }

    // Receive function to explicitly handle receiving ether
    receive() external payable {
        // Emit an event when ether is directly sent to the contract
        emit Received(msg.sender, msg.value);
    }

    function _setPendingImplementation(address newPendingImplementation) public {
        require(msg.sender == admin, "SET_PENDING_IMPLEMENTATION_OWNER_CHECK");
        address oldPendingImplementation = pendingImplementation;
        pendingImplementation = newPendingImplementation;
        emit NewPendingImplementation(oldPendingImplementation, pendingImplementation);
    }

    function _acceptImplementation() public {
        require(msg.sender == pendingImplementation && pendingImplementation != address(0), "ACCEPT_PENDING_IMPLEMENTATION_ADDRESS_CHECK");
        address oldImplementation = implementation;
        implementation = pendingImplementation;
        pendingImplementation = address(0);
        emit NewImplementation(oldImplementation, implementation);
    }

    function _setPendingAdmin(address newPendingAdmin) public {
        require(msg.sender == admin, "SET_PENDING_ADMIN_OWNER_CHECK");
        address oldPendingAdmin = pendingAdmin;
        pendingAdmin = newPendingAdmin;
        emit NewPendingAdmin(oldPendingAdmin, newPendingAdmin);
    }

    function _acceptAdmin() public {
        require(msg.sender == pendingAdmin && pendingAdmin != address(0), "ACCEPT_ADMIN_PENDING_ADMIN_CHECK");
        address oldAdmin = admin;
        admin = pendingAdmin;
        pendingAdmin = address(0);
        emit NewAdmin(oldAdmin, admin);
    }
}
