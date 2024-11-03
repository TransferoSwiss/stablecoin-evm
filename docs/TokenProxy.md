# Solidity API

## TokenProxy

_this should be deployed second_

### constructor

```solidity
constructor(address _logic, address admin_) public payable
```

_Proxy constructor, will link it to a logic contract and give this contract a Proxy admin_

#### Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| _logic | address | address of the security LOGIC contract |
| admin_ | address | address of the wallet that will be proxy admin to this contract |

