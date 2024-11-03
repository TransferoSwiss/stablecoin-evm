# Solidity API

## Token

_ERC20 Token_

### _currency

```solidity
string _currency
```

### masterMinter

```solidity
address masterMinter
```

### pauser

```solidity
address pauser
```

### _decimals

```solidity
uint8 _decimals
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
event PauserChanged(address newAddress)
```

### SymbolChanged

```solidity
event SymbolChanged(string newSymbol)
```

### NameChanged

```solidity
event NameChanged(string newName)
```

### CurrencyChanged

```solidity
event CurrencyChanged(string newCurrency)
```

### initialize

```solidity
function initialize(string name_, string symbol_, string currency_, uint8 decimals_, address _masterMinter, address _pauser, address _blacklister, address owner_) public
```

### decimals

```solidity
function decimals() public view returns (uint8)
```

_Returns the number of decimals used to get its user representation.
For example, if `decimals` equals `2`, a balance of `505` tokens should
be displayed to a user as `5.05` (`505 / 10 ** 2`).

Tokens usually opt for a value of 18, imitating the relationship between
Ether and Wei. This is the value {ERC20} uses, unless this function is
overridden;

NOTE: This information is only used for _display_ purposes: it in
no way affects any of the arithmetic of the contract, including
{IERC20-balanceOf} and {IERC20-transfer}._

### onlyMinters

```solidity
modifier onlyMinters()
```

_Throws if called by any account other than a minter_

### mint

```solidity
function mint(address _to, uint256 _amount) public returns (bool)
```

_Function to mint tokens_

#### Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| _to | address | The address that will receive the minted tokens. |
| _amount | uint256 | The amount of tokens to mint. Must be less than or equal to the minterAllowance of the caller. |

#### Return Values

| Name | Type | Description |
| ---- | ---- | ----------- |
| [0] | bool | A boolean that indicates if the operation was successful. |

### onlyMasterMinter

```solidity
modifier onlyMasterMinter()
```

_Throws if called by any account other than the masterMinter_

### minterAllowance

```solidity
function minterAllowance(address minter) public view returns (uint256)
```

_Get minter allowance for an account_

#### Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| minter | address | The address of the minter |

### isMinter

```solidity
function isMinter(address account) public view returns (bool)
```

_Checks if account is a minter_

#### Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| account | address | The address to check |

### approve

```solidity
function approve(address _spender, uint256 _value) public returns (bool)
```

_Adds blacklisted check to approve_

#### Return Values

| Name | Type | Description |
| ---- | ---- | ----------- |
| [0] | bool | True if the operation was successful. |

### increaseAllowance

```solidity
function increaseAllowance(address spender, uint256 addedValue) public returns (bool)
```

_Atomically increases the allowance granted to `spender` by the caller.

This is an alternative to {approve} that can be used as a mitigation for
problems described in {IERC20-approve}.

Emits an {Approval} event indicating the updated allowance.

Requirements:

- `spender` cannot be the zero address._

### decreaseAllowance

```solidity
function decreaseAllowance(address spender, uint256 subtractedValue) public returns (bool)
```

_Atomically decreases the allowance granted to `spender` by the caller.

This is an alternative to {approve} that can be used as a mitigation for
problems described in {IERC20-approve}.

Emits an {Approval} event indicating the updated allowance.

Requirements:

- `spender` cannot be the zero address.
- `spender` must have allowance for the caller of at least
`subtractedValue`._

### transferFrom

```solidity
function transferFrom(address _from, address _to, uint256 _value) public returns (bool)
```

_Transfer tokens from one address to another._

#### Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| _from | address | address The address which you want to send tokens from |
| _to | address | address The address which you want to transfer to |
| _value | uint256 | uint256 the amount of tokens to be transferred |

#### Return Values

| Name | Type | Description |
| ---- | ---- | ----------- |
| [0] | bool | bool success |

### transfer

```solidity
function transfer(address _to, uint256 _value) public returns (bool)
```

_transfer token for a specified address_

#### Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| _to | address | The address to transfer to. |
| _value | uint256 | The amount to be transferred. |

#### Return Values

| Name | Type | Description |
| ---- | ---- | ----------- |
| [0] | bool | bool success |

### configureMinter

```solidity
function configureMinter(address minter, uint256 minterAllowedAmount) public returns (bool)
```

_Function to add/update a new minter_

#### Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| minter | address | The address of the minter |
| minterAllowedAmount | uint256 | The minting amount allowed for the minter |

#### Return Values

| Name | Type | Description |
| ---- | ---- | ----------- |
| [0] | bool | True if the operation was successful. |

### removeMinter

```solidity
function removeMinter(address minter) public returns (bool)
```

_Function to remove a minter_

#### Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| minter | address | The address of the minter to remove |

#### Return Values

| Name | Type | Description |
| ---- | ---- | ----------- |
| [0] | bool | True if the operation was successful. |

### burn

```solidity
function burn(uint256 _amount) public
```

_allows a minter to burn some of its own tokens
Validates that caller is a minter and that sender is not blacklisted
amount is less than or equal to the minter's account balance_

#### Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| _amount | uint256 | uint256 the amount of tokens to be burned |

### updateMasterMinter

```solidity
function updateMasterMinter(address _newMasterMinter) public
```

### onlyPauser

```solidity
modifier onlyPauser()
```

_throws if called by any account other than the pauser_

### pause

```solidity
function pause() public
```

_Triggers stopped state.

Requirements:

- The contract must not be paused._

### unpause

```solidity
function unpause() public
```

_Returns to normal state.

Requirements:

- The contract must be paused._

### updateSymbol

```solidity
function updateSymbol(string newSymbol) public
```

### updateName

```solidity
function updateName(string newName) public
```

### updateCurrency

```solidity
function updateCurrency(string newCurrency) public
```

### onlyOwnerCallback

```solidity
function onlyOwnerCallback() internal view returns (bool)
```

_Serves as a hook to the contract that inherits from this one,
implement it with onlyOwner modifier_

### updatePauser

```solidity
function updatePauser(address newPauser) external
```

