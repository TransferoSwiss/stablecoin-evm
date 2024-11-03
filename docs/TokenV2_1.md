# Solidity API

## TokenV2_1

_ERC20 Token with access control, blacklist, pausing, and minting functionalities._

### masterMinter

```solidity
address masterMinter
```

### pauser

```solidity
address pauser
```

### minters

```solidity
mapping(address => bool) minters
```

### minterAllowed

```solidity
mapping(address => uint256) minterAllowed
```

### Mint

```solidity
event Mint(address minter, address to, uint256 amount)
```

### Burn

```solidity
event Burn(address burner, uint256 amount)
```

### MinterConfigured

```solidity
event MinterConfigured(address minter, uint256 minterAllowedAmount)
```

### MinterRemoved

```solidity
event MinterRemoved(address oldMinter)
```

### MasterMinterChanged

```solidity
event MasterMinterChanged(address newMasterMinter)
```

### PauserChanged

```solidity
event PauserChanged(address newPauser)
```

### initialize

```solidity
function initialize(string name_, string symbol_, string currency_, uint8 decimals_, address _masterMinter, address _pauser, address _blacklister, address owner_) public
```

_Initializes the contract with initial values._

#### Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| name_ | string | The name of the token. |
| symbol_ | string | The symbol of the token. |
| currency_ | string | The currency type (e.g., "USD"). |
| decimals_ | uint8 | The number of decimal places for the token. |
| _masterMinter | address | The address of the master minter. |
| _pauser | address | The address with pausing permissions. |
| _blacklister | address | The address with blacklisting permissions. |
| owner_ | address | The owner address of the contract. |

### decimals

```solidity
function decimals() public view returns (uint8)
```

_Returns the number of decimals used to get the token's representation._

### currency

```solidity
function currency() public view returns (string)
```

_Returns the currency symbol for the token._

### isMinter

```solidity
function isMinter(address account) public view returns (bool)
```

_Checks if account is a minter_

#### Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| account | address | The address to check |

### onlyMinters

```solidity
modifier onlyMinters()
```

_Modifier to restrict function to minters only._

### onlyMasterMinter

```solidity
modifier onlyMasterMinter()
```

_Modifier to restrict function to the master minter only._

### mint

```solidity
function mint(address to, uint256 amount) public
```

_Allows a minter to mint tokens to a specific address._

#### Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| to | address | The address that will receive the minted tokens. |
| amount | uint256 | The amount of tokens to mint. |

### addMinter

```solidity
function addMinter(address minter, uint256 allowedAmount) public
```

_Allows the master minter to configure a new minter and its allowance._

#### Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| minter | address | The address of the minter. |
| allowedAmount | uint256 | The minting allowance for the minter. |

### removeMinter

```solidity
function removeMinter(address minter) public
```

_Allows the master minter to remove a minter._

#### Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| minter | address | The address of the minter to be removed. |

### burn

```solidity
function burn(uint256 amount) public
```

_Allows a minter to burn a specified amount of their own tokens._

#### Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| amount | uint256 | The amount of tokens to be burned. |

### updateMasterMinter

```solidity
function updateMasterMinter(address newMasterMinter) public
```

_Allows the owner to update the master minter address._

#### Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| newMasterMinter | address | The new master minter address. |

### onlyPauser

```solidity
modifier onlyPauser()
```

_Modifier to restrict function to the pauser only._

### pause

```solidity
function pause() public
```

_Pauses the contract, restricted to the pauser._

### unpause

```solidity
function unpause() public
```

_Unpauses the contract, restricted to the pauser._

### updatePauser

```solidity
function updatePauser(address newPauser) public
```

_Allows the owner to update the pauser address._

#### Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| newPauser | address | The new pauser address. |

### onlyOwnerCallback

```solidity
function onlyOwnerCallback() internal view returns (bool)
```

_Callback function required by Blacklistable for owner validation._

### transfer

```solidity
function transfer(address to, uint256 amount) public returns (bool)
```

_Overrides the transfer function to include blacklist check._

### transferFrom

```solidity
function transferFrom(address from, address to, uint256 amount) public returns (bool)
```

_Overrides the transferFrom function to include blacklist check._

