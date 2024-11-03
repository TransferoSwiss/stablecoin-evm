# Solidity API

## Blacklistable

### blacklister

```solidity
address blacklister
```

### blacklisted

```solidity
mapping(address => bool) blacklisted
```

### Blacklisted

```solidity
event Blacklisted(address _account)
```

### UnBlacklisted

```solidity
event UnBlacklisted(address _account)
```

### BlacklisterChanged

```solidity
event BlacklisterChanged(address newBlacklister)
```

### onlyBlacklister

```solidity
modifier onlyBlacklister()
```

_Throws if called by any account other than the blacklister_

### notBlacklisted

```solidity
modifier notBlacklisted(address _account)
```

_Throws if argument account is blacklisted_

#### Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| _account | address | The address to check |

### isBlacklisted

```solidity
function isBlacklisted(address _account) public view virtual returns (bool)
```

_Checks if account is blacklisted_

#### Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| _account | address | The address to check |

#### Return Values

| Name | Type | Description |
| ---- | ---- | ----------- |
| [0] | bool | bool indicating if the account is blacklisted |

### blacklist

```solidity
function blacklist(address _account) public
```

_Adds account to blacklist_

#### Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| _account | address | The address to blacklist |

### unBlacklist

```solidity
function unBlacklist(address _account) public
```

_Removes account from blacklist_

#### Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| _account | address | The address to remove from the blacklist |

### updateBlacklister

```solidity
function updateBlacklister(address newBlacklister) public virtual
```

_Updates the blacklister address. Can only be called by the owner._

#### Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| newBlacklister | address | The new blacklister address. |

### onlyOwnerCallback

```solidity
function onlyOwnerCallback() internal view virtual returns (bool)
```

_Callback function to be implemented by inheriting contracts to enforce ownership check._

