# Token Contract Evolution & Update History

**Repository:** stablecoin-v2
**Pattern:** OpenZeppelin Upgradeable Proxy (ERC-1967)
**Solidity Version:** 0.8.25

This document tracks all changes across token contract versions, explaining what was changed, why, and how to use new features.

---

## Table of Contents

1. [Version Overview](#version-overview)
2. [TokenV2 - Base Implementation](#tokenv2---base-implementation)
3. [TokenV2_1 - Code Quality & Refinements](#tokenv2_1---code-quality--refinements)
4. [TokenV2_2 - Gasless Transactions (EIP-2612 & EIP-3009)](#tokenv2_2---gasless-transactions-eip-2612--eip-3009)
5. [Migration Guide](#migration-guide)
6. [Quick Reference](#quick-reference)

---

## Version Overview

| Version | Release Date | Key Features | Breaking Changes | Standards |
|---------|--------------|--------------|------------------|-----------|
| **TokenV2** | Initial | ERC-20, Pausable, Blacklist, Minting | N/A | EIP-20 |
| **TokenV2_1** | Pre-2025 | Code quality, better errors, visibility fixes | Minor (function names) | EIP-20 |
| **TokenV2_2** | Oct 2025 | Gasless approvals & transfers | None (backward compatible) | EIP-20, EIP-2612, EIP-3009, EIP-712, EIP-1271 |

---

## TokenV2 - Base Implementation

### Overview
The foundational implementation of a managed ERC-20 token with enterprise features.

### Core Features

#### 1. Role-Based Access Control
```solidity
address public owner;          // Full contract control
address public masterMinter;   // Manages minters
address public pauser;         // Can pause/unpause
address public blacklister;    // Manages blacklist
```

#### 2. Minting System
- **Master Minter**: Adds/removes minters and sets their allowances
- **Minters**: Can mint tokens up to their allowance
- **Allowance Tracking**: Each minter has a decreasing allowance per mint

```solidity
function configureMinter(address minter, uint256 minterAllowedAmount) public
function removeMinter(address minter) public
function mint(address _to, uint256 _amount) public returns (bool)
```

#### 3. Pausable Operations
- Pauser can pause/unpause all token transfers
- Minting, burning, and approvals blocked when paused

```solidity
function pause() public
function unpause() public
```

#### 4. Blacklist Functionality
- Blacklister can add/remove addresses from blacklist
- Blacklisted addresses cannot transfer, receive, mint, or burn

```solidity
function blacklist(address account) public
function unBlacklist(address account) public
function isBlacklisted(address account) public view returns (bool)
```

#### 5. Token Metadata Updates (V2 Feature)
```solidity
function updateSymbol(string calldata newSymbol) public
function updateName(string calldata newName) public
function updateCurrency(string calldata newCurrency) public
```

### Storage Layout (TokenV2)
```solidity
// ERC20Upgradeable storage
mapping(address => uint256) private _balances;
mapping(address => mapping(address => uint256)) private _allowances;
uint256 private _totalSupply;
string internal _name;
string internal _symbol;

// TokenV2 storage
string public _currency;                              // Slot 1
address public masterMinter;                          // Slot 2
address public pauser;                                // Slot 3
uint8 internal _decimals;                             // Slot 4
mapping(address => bool) internal minters;            // Slot 5
mapping(address => uint256) internal minterAllowed;   // Slot 6

// Blacklistable storage
address public blacklister;                           // Slot 7
mapping(address => bool) internal blacklisted;        // Slot 8

// OwnableUpgradeable storage
address private _owner;                               // Inherited

// PausableUpgradeable storage
bool private _paused;                                 // Inherited
```

### Known Limitations
- ❌ No gasless transactions support
- ❌ Error messages not descriptive enough
- ❌ Some visibility issues (`_currency` public instead of private)
- ❌ Mint blocked when paused (sometimes needed for recovery)
- ❌ No way to update pauser role
- ❌ Function naming inconsistencies

---

## TokenV2_1 - Code Quality & Refinements

### Overview
A refinement release focused on code quality, better developer experience, and fixing technical debt without adding new features.

### What Changed from TokenV2

#### 1. ✅ Improved Error Messages
**Before (TokenV2):**
```solidity
require(_masterMinter != address(0));
require(minters[msg.sender] == true, "caller is not a minter");
```

**After (TokenV2_1):**
```solidity
require(_masterMinter != address(0), "MasterMinter cannot be zero address");
require(minters[msg.sender], "Caller is not a minter");
```

**Why:** Better debugging and clearer error messages for failed transactions.

#### 2. ✅ Function Naming Clarity
**Before (TokenV2):**
```solidity
function configureMinter(address minter, uint256 minterAllowedAmount) public
```

**After (TokenV2_1):**
```solidity
function addMinter(address minter, uint256 allowedAmount) public
```

**Why:** More intuitive function names that better express intent.

#### 3. ✅ Visibility & Encapsulation
**Before (TokenV2):**
```solidity
string public _currency;  // Public storage variable
```

**After (TokenV2_1):**
```solidity
string private _currency;  // Private storage
function currency() public view returns (string memory) { return _currency; }
```

**Why:** Follows Solidity best practices for private storage with public getters.

#### 4. ✅ Mint During Pause
**Before (TokenV2):**
```solidity
function mint(address _to, uint256 _amount)
    public
    whenNotPaused  // ❌ Blocks minting when paused
```

**After (TokenV2_1):**
```solidity
function mint(address to, uint256 amount)
    public
    onlyMinters  // ✅ Allows emergency minting when paused
```

**Why:** Emergency situations may require minting even when transfers are paused.

#### 5. ✅ Pauser Management
**Added in TokenV2_1:**
```solidity
function updatePauser(address newPauser) public onlyOwner
event PauserChanged(address indexed newPauser);
```

**Why:** Owner should be able to update pauser role like other roles.

#### 6. ✅ Code Documentation
- Added NatSpec comments to all public functions
- Clearer parameter naming
- Better internal documentation

#### 7. ✅ Return Value Consistency
**Before (TokenV2):**
```solidity
function mint(...) public returns (bool)  // Returns true
function configureMinter(...) public returns (bool)
```

**After (TokenV2_1):**
```solidity
function mint(...) public  // No return value needed
function addMinter(...) public
```

**Why:** Functions that always succeed don't need return values.

#### 8. ✅ Modifier Organization
**TokenV2_1** groups all modifiers together for better readability:
```solidity
modifier onlyMinters() { ... }
modifier onlyMasterMinter() { ... }
modifier onlyPauser() { ... }
```

### Storage Layout (TokenV2_1)
```solidity
// Identical to TokenV2 - fully compatible upgrade
// Only visibility changed (_currency public → private)
// Same storage slots, same layout
```

### Migration from TokenV2 to TokenV2_1

#### Upgrade Process
```bash
# 1. Deploy new TokenV2_1 implementation
npx hardhat upgradeProxy --proxy <address> --upgrade-to TokenV2_1 --network <network>

# 2. No initialization needed - storage compatible
# All existing functionality preserved
```

#### Breaking Changes
⚠️ **Minor API Changes:**
- `configureMinter()` → `addMinter()` (function renamed)
- `_currency` no longer public (use `currency()` getter)
- Some functions no longer return boolean (void instead)

#### Backward Compatibility
✅ All TokenV2 functionality preserved
✅ No storage migration needed
✅ Existing integrations work with minimal changes

---

## TokenV2_2 - Gasless Transactions (EIP-2612 & EIP-3009)

### Overview
Major feature release adding gasless transaction capabilities following Circle's USDC architecture. Enables meta-transactions and improves UX by allowing users to interact without native gas tokens.

### Why Gasless Transactions?

**Problem:** Users need native tokens (ETH, MATIC, etc.) to pay gas for approvals and transfers.

**Solution:** Sign operations off-chain, let relayers submit them on-chain.

**Benefits:**
- 🚀 Better UX - No need for users to hold native tokens
- 💰 Lower friction - Businesses can sponsor user transactions
- 🔄 Meta-transactions - Enable gasless DeFi interactions
- 🌐 Industry standard - Same as USDC ($30B+ market cap)

### What Changed from TokenV2_1

#### 1. ✅ EIP-2612 Permit (Gasless Approvals)

**New Functions:**
```solidity
function permit(
    address owner,
    address spender,
    uint256 value,
    uint256 deadline,
    bytes memory signature
) external

function permit(
    address owner,
    address spender,
    uint256 value,
    uint256 deadline,
    uint8 v, bytes32 r, bytes32 s
) external

function nonces(address owner) external view returns (uint256)
```

**How It Works:**
1. User signs approval off-chain
2. Relayer (or DApp) submits signed approval
3. Token approval happens without user paying gas

**Use Case Example:**
```javascript
// User wants to trade on DEX but has no ETH for gas
// 1. User signs permit off-chain
const signature = await wallet.signTypedData(domain, types, permit);

// 2. DEX submits permit + executes trade in one transaction
await dex.tradeWithPermit(permit, signature, tradeData);
```

#### 2. ✅ EIP-3009 Transfer Authorization (Gasless Transfers)

**New Functions:**
```solidity
function transferWithAuthorization(
    address from,
    address to,
    uint256 value,
    uint256 validAfter,
    uint256 validBefore,
    bytes32 nonce,
    bytes memory signature
) external

function receiveWithAuthorization(
    address from,
    address to,
    uint256 value,
    uint256 validAfter,
    uint256 validBefore,
    bytes32 nonce,
    bytes memory signature
) external

function cancelAuthorization(
    address authorizer,
    bytes32 nonce,
    bytes memory signature
) external

function authorizationState(address authorizer, bytes32 nonce)
    external view returns (bool)
```

**How It Works:**
1. User signs transfer authorization off-chain
2. Recipient (or relayer) submits authorization
3. Transfer executes without user paying gas

**Use Case Examples:**

**Merchant Payments:**
```javascript
// Customer signs payment authorization
const auth = await customer.signTransferAuthorization({
    from: customer.address,
    to: merchant.address,
    value: 100e6, // $100 USDC
    validAfter: now,
    validBefore: now + 3600, // Valid for 1 hour
    nonce: randomNonce()
});

// Merchant submits to complete payment
await token.transferWithAuthorization(...auth);
```

**Subscription Payments:**
```javascript
// User signs authorization for monthly payment
const auth = await user.signReceiveAuthorization({
    from: user.address,
    to: subscriptionService.address,
    value: 10e6, // $10/month
    validAfter: billingDate,
    validBefore: billingDate + 86400, // 24hr window
    nonce: uniqueNonce
});

// Service pulls payment when billing date arrives
await token.receiveWithAuthorization(...auth);
```

#### 3. ✅ EIP-712 Typed Structured Data

**New Functions:**
```solidity
function DOMAIN_SEPARATOR() external view returns (bytes32)
function version() external pure returns (string memory) // Returns "2"
```

**What It Provides:**
- Human-readable signature data
- Chain-specific domain separation
- Prevents cross-chain replay attacks
- Industry standard (Metamask, WalletConnect support)

**Domain Separator Structure:**
```solidity
EIP712Domain(
    string name,      // Token name
    string version,   // "2"
    uint256 chainId,  // Current chain ID
    address verifyingContract  // Token address
)
```

#### 4. ✅ EIP-1271 Smart Contract Wallet Support

**What It Enables:**
- Gnosis Safe can sign permits/authorizations
- Multisig wallets can use gasless features
- Smart contract accounts fully supported

**How It Works:**
```solidity
// Signature validation checks both EOA and EIP-1271
if (isContract(signer)) {
    // Call EIP-1271 isValidSignature()
    return IERC1271(signer).isValidSignature(hash, signature);
} else {
    // Standard ECDSA recovery for EOA
    return ECRecover.recover(hash, signature) == signer;
}
```

### New Files Created (10 Files)

#### Utility Libraries (4 files)
1. **`contracts/util/EIP712.sol`**
   - EIP-712 domain separator calculation
   - Chain ID detection
   - Domain hash computation

2. **`contracts/util/MessageHashUtils.sol`**
   - Typed data hash utilities
   - EIP-712 message hashing
   - Consistent hash formatting

3. **`contracts/util/ECRecover.sol`**
   - Safe ECDSA signature recovery
   - Prevents signature malleability
   - Returns address(0) on invalid signatures

4. **`contracts/util/SignatureChecker.sol`**
   - Unified signature validation
   - EOA (ECDSA) + Smart Contract (EIP-1271)
   - Single interface for all wallet types

#### Interfaces (1 file)
5. **`contracts/interface/IERC1271.sol`**
   - Standard smart contract signature interface
   - `isValidSignature(bytes32 hash, bytes memory signature) returns (bytes4)`

#### Base Contracts (3 files)
6. **`contracts/v2/EIP712Domain.sol`**
   - Domain separator base contract
   - Handles chain ID forks
   - Cached domain separator for gas efficiency

7. **`contracts/v2/AbstractTokenV2.sol`**
   - Interface adapter for USDC compatibility
   - Exposes internal `_increaseAllowance()` and `_decreaseAllowance()`
   - Bridge between TokenV2_1 and new features

8. **`contracts/v2/EIP2612.sol`**
   - EIP-2612 permit implementation
   - Nonce management
   - Deadline validation
   - Signature verification

#### Core Implementation (2 files)
9. **`contracts/v2/EIP3009.sol`**
   - EIP-3009 transfer authorization
   - Time window validation (validAfter/validBefore)
   - Random nonce tracking
   - Authorization cancellation

10. **`contracts/TokenV2_2.sol`**
    - Main contract inheriting all features
    - Initialization logic
    - Feature orchestration

### Modified Files (1 file)

**`contracts/TokenV2_1.sol`** - Added internal helper methods:
```solidity
// Added to support EIP2612 permit functionality
function _increaseAllowance(address owner, address spender, uint256 addedValue) internal {
    _approve(owner, spender, allowance(owner, spender) + addedValue);
}

function _decreaseAllowance(address owner, address spender, uint256 subtractedValue) internal {
    uint256 currentAllowance = allowance(owner, spender);
    require(currentAllowance >= subtractedValue, "ERC20: decreased allowance below zero");
    _approve(owner, spender, currentAllowance - subtractedValue);
}
```

**Why:** EIP2612 needs to modify allowances on behalf of the owner, requires internal methods.

### Storage Layout (TokenV2_2)

```solidity
// All TokenV2_1 storage (UNCHANGED - fully compatible)
// ... existing storage slots ...

// New TokenV2_2 storage (APPENDED - upgrade safe)
mapping(address => uint256) internal _permitNonces;                    // Slot N+1
mapping(address => mapping(bytes32 => bool)) internal _authorizationStates;  // Slot N+2
bytes32 private _DEPRECATED_CACHED_DOMAIN_SEPARATOR;                   // Slot N+3 (deprecated)
uint8 private _initializedVersion;                                     // Slot N+4
```

**Storage Compatibility:** ✅ All new storage appended to end, no conflicts

### Architecture

#### Inheritance Chain
```
TokenV2_2
  ├─ TokenV2_1 (all existing functionality)
  ├─ EIP2612 (permit)
  │   ├─ AbstractTokenV2 (interface adapter)
  │   └─ EIP712Domain (domain separator)
  └─ EIP3009 (transfer authorization)
      ├─ AbstractTokenV2 (interface adapter)
      └─ EIP712Domain (domain separator)
```

#### Data Flow Example (Permit)
```
1. User signs permit off-chain
   ↓
2. Relayer calls permit()
   ↓
3. EIP712Domain calculates domain separator
   ↓
4. MessageHashUtils creates EIP-712 hash
   ↓
5. SignatureChecker validates signature (EOA or EIP-1271)
   ↓
6. _increaseAllowance() updates approval
   ↓
7. Nonce incremented, Approval event emitted
```

### Solidity Version Adaptations (0.6.12 → 0.8.25)

| USDC (0.6.12) | TokenV2_2 (0.8.25) | Reason |
|---------------|---------------------|--------|
| `now` | `block.timestamp` | `now` deprecated in 0.7.0 |
| `assembly { chainId := chainid() }` | `block.chainid` | Native support in 0.8.0 |
| `uint256(-1)` | `type(uint256).max` | Better type safety in 0.8.0 |
| SafeMath library | Built-in | Automatic overflow checks in 0.8.0 |
| `ecrecover()` | `ECRecover.recover()` | Enhanced safety wrapper |

### Security Features

✅ **EIP-712 Typed Structured Data** - Prevents signature malleability
✅ **Domain Separator per Chain** - Prevents cross-chain replay attacks
✅ **Nonce Management** - Prevents replay attacks
✅ **Deadline Enforcement** - Time-bound signatures (Permit)
✅ **Time Windows** - validAfter/validBefore (Authorization)
✅ **EIP-1271 Support** - Smart contract wallet signatures
✅ **Pause & Blacklist Integration** - All new functions respect existing controls
✅ **Authorization Cancellation** - Users can revoke unused authorizations

### Migration from TokenV2_1 to TokenV2_2

#### Upgrade Process
```bash
# 1. Deploy TokenV2_2 implementation
npx hardhat upgradeWorkflow \
  --proxy <address> \
  --upgrade-to TokenV2_2 \
  --verify \
  --wait-for-confirmations \
  --network <network>

# 2. Initialize V2_2 (required - sets up domain separator)
# This is done automatically by upgradeWorkflow task
TokenV2_2(proxyAddress).initializeV2_2("");
```

#### Initialization Function
```solidity
function initializeV2_2(string calldata newSymbol) external {
    // Can only be called once
    require(_initializedVersion < 2, "Already initialized");
    _initializedVersion = 2;

    // Optional: update symbol during upgrade
    if (bytes(newSymbol).length > 0) {
        _symbol = newSymbol;
        emit SymbolChanged(newSymbol);
    }
}
```

#### Breaking Changes
✅ **None** - Fully backward compatible with TokenV2_1

#### Backward Compatibility
✅ All TokenV2_1 functions work exactly the same
✅ No storage migration needed
✅ Only new functions added
✅ Existing integrations unaffected

### Testing Requirements

#### EIP-2612 Permit Tests
- [ ] Valid EOA signature permits successfully
- [ ] Expired deadline reverts
- [ ] Reused nonce reverts
- [ ] Invalid signature reverts
- [ ] Blacklisted owner/spender reverts
- [ ] Paused contract reverts
- [ ] Nonce increments correctly
- [ ] EIP-1271 smart wallet signatures work
- [ ] Max deadline (uint256.max) works

#### EIP-3009 Authorization Tests
- [ ] Transfer with authorization succeeds
- [ ] Receive with authorization (caller must be payee)
- [ ] Future validAfter reverts
- [ ] Expired validBefore reverts
- [ ] Reused nonce reverts
- [ ] Canceled authorization reverts
- [ ] Time window edge cases
- [ ] Random nonce tracking

#### Upgrade Tests
- [ ] Upgrade from TokenV2_1 preserves all state
- [ ] initializeV2_2() only callable once
- [ ] All TokenV2_1 functions still work
- [ ] Domain separator calculated correctly
- [ ] Chain fork handling (domain separator updates)

#### Security Tests
- [ ] Cross-chain replay protection
- [ ] Signature malleability protection
- [ ] Nonce replay protection
- [ ] Pause state respected on all new functions
- [ ] Blacklist state respected on all new functions

### Benefits & Use Cases

#### For Users
✅ **No Gas Required** - Approve and transfer without native tokens
✅ **Better UX** - One-click approvals via signatures
✅ **Mobile Friendly** - No need to manage multiple tokens

#### For Businesses
✅ **Sponsored Transactions** - Pay gas for user operations
✅ **Subscription Models** - Pull payments with authorization
✅ **Simplified Onboarding** - Users don't need native tokens to start

#### For Developers
✅ **Meta-Transaction Ready** - Build gasless DApps
✅ **Standard Compliance** - Compatible with all major tools
✅ **Audited Patterns** - Following Circle's battle-tested code

#### Real-World Examples

**DeFi Trading:**
```javascript
// User trades without ETH
const permit = await user.signPermit(dex, amount);
await dex.swapWithPermit(permit, signature, swapParams);
```

**Bill Payments:**
```javascript
// Utility company pulls monthly payment
const auth = await customer.signReceiveAuthorization({
    to: utilityCompany,
    value: monthlyBill,
    validAfter: billingDate
});
// Company submits when billing date arrives
```

**Gaming Micro-transactions:**
```javascript
// Player buys item without gas
const transfer = await player.signTransferAuthorization({
    to: gameMarketplace,
    value: itemPrice
});
// Game submits transaction
```

### Code Statistics

| Category | Files | Total Lines |
|----------|-------|-------------|
| Utility Libraries | 4 | ~350 |
| Interfaces | 1 | ~20 |
| Base Contracts | 3 | ~200 |
| Core Implementation | 2 | ~480 |
| **Total New Code** | **10** | **~1,050** |
| **Modified Files** | **1** | **~50** |
| **Total Impact** | **11 files** | **~1,100 lines** |

---

## Migration Guide

### Upgrading from TokenV2 to TokenV2_1

```bash
# 1. Deploy TokenV2_1
npx hardhat upgradeProxy --proxy <address> --upgrade-to TokenV2_1 --network <network>

# 2. Update frontend code (if needed)
# OLD: configureMinter(addr, amount)
# NEW: addMinter(addr, amount)

# OLD: token._currency()
# NEW: token.currency()
```

### Upgrading from TokenV2_1 to TokenV2_2

```bash
# 1. Deploy and initialize TokenV2_2
npx hardhat upgradeWorkflow \
  --proxy <address> \
  --upgrade-to TokenV2_2 \
  --verify \
  --network <network>

# 2. No frontend changes required (backward compatible)
# 3. Add new gasless features to your DApp (optional)
```

### Complete Upgrade Path (TokenV2 → TokenV2_2)

```bash
# Option 1: Two-step upgrade
npx hardhat upgradeProxy --proxy <address> --upgrade-to TokenV2_1 --network <network>
npx hardhat upgradeWorkflow --proxy <address> --upgrade-to TokenV2_2 --verify --network <network>

# Option 2: Direct upgrade (recommended)
npx hardhat upgradeWorkflow --proxy <address> --upgrade-to TokenV2_2 --verify --network <network>
```

---

## Quick Reference

### Function Comparison Across Versions

| Function | TokenV2 | TokenV2_1 | TokenV2_2 |
|----------|---------|-----------|-----------|
| **Basic ERC-20** |
| `transfer()` | ✅ | ✅ | ✅ |
| `transferFrom()` | ✅ | ✅ | ✅ |
| `approve()` | ✅ | ✅ | ✅ |
| `balanceOf()` | ✅ | ✅ | ✅ |
| **Minting** |
| `mint()` | ✅ | ✅ | ✅ |
| `burn()` | ✅ | ✅ | ✅ |
| `configureMinter()` | ✅ | ❌ Renamed | ❌ |
| `addMinter()` | ❌ | ✅ | ✅ |
| `removeMinter()` | ✅ | ✅ | ✅ |
| **Access Control** |
| `pause()` | ✅ | ✅ | ✅ |
| `unpause()` | ✅ | ✅ | ✅ |
| `blacklist()` | ✅ | ✅ | ✅ |
| `updatePauser()` | ❌ | ✅ | ✅ |
| **Metadata** |
| `updateSymbol()` | ✅ | ✅ | ✅ |
| `updateName()` | ✅ | ✅ | ✅ |
| `updateCurrency()` | ✅ | ✅ | ✅ |
| `currency()` getter | ❌ | ✅ | ✅ |
| **Gasless (EIP-2612)** |
| `permit()` | ❌ | ❌ | ✅ |
| `nonces()` | ❌ | ❌ | ✅ |
| **Gasless (EIP-3009)** |
| `transferWithAuthorization()` | ❌ | ❌ | ✅ |
| `receiveWithAuthorization()` | ❌ | ❌ | ✅ |
| `cancelAuthorization()` | ❌ | ❌ | ✅ |
| `authorizationState()` | ❌ | ❌ | ✅ |
| **EIP-712** |
| `DOMAIN_SEPARATOR()` | ❌ | ❌ | ✅ |
| `version()` | ❌ | ❌ | ✅ |

### Standard Compliance

| Standard | TokenV2 | TokenV2_1 | TokenV2_2 | Description |
|----------|---------|-----------|-----------|-------------|
| EIP-20 | ✅ | ✅ | ✅ | Standard ERC-20 |
| EIP-2612 | ❌ | ❌ | ✅ | Permit (gasless approvals) |
| EIP-3009 | ❌ | ❌ | ✅ | Transfer authorization (gasless transfers) |
| EIP-712 | ❌ | ❌ | ✅ | Typed structured data |
| EIP-1271 | ❌ | ❌ | ✅ | Smart contract signatures |
| ERC-1967 | ✅ | ✅ | ✅ | Proxy storage slots |

### Key Differences Summary

#### TokenV2 vs TokenV2_1
- **Focus:** Code quality and developer experience
- **Changes:** Better errors, function naming, visibility fixes
- **Compatibility:** Minor breaking changes (function renames)
- **Recommendation:** Upgrade for better maintainability

#### TokenV2_1 vs TokenV2_2
- **Focus:** Gasless transactions and UX
- **Changes:** Major feature addition (EIP-2612, EIP-3009)
- **Compatibility:** Fully backward compatible
- **Recommendation:** Upgrade for competitive feature set

---

## Implementation References

All TokenV2_2 gasless features follow Circle's USDC implementation:
- **Repository:** https://github.com/circlefin/stablecoin-evm
- **Standards:** EIP-2612, EIP-3009, EIP-712, EIP-1271
- **Audit Status:** Multiple audits by Trail of Bits, ChainSecurity

**Circle USDC Versions Used as Reference:**
- `FiatTokenV2.sol` - Base implementation
- `FiatTokenV2_1.sol` - Permit implementation
- `FiatTokenV2_2.sol` - Transfer authorization

**Adaptations Made:**
- Solidity 0.6.12 → 0.8.25
- USDC-specific features removed
- Integrated with existing TokenV2_1 architecture

---

## Support & Documentation

### Official Resources
- **Hardhat Config:** `hardhat.config.ts`
- **Task Reference:** `README.md`
- **Test Suite:** `test/` directory
- **Helper Scripts:** `helpers/` directory

### Network Deployment
- **Supported Networks:** 30+ EVM chains (see `hardhat.config.ts`)
- **Testnets:** Sepolia, Polygon Amoy, Arbitrum Sepolia, etc.
- **Mainnets:** Ethereum, Polygon, BSC, Avalanche, Arbitrum, Base, etc.

### Questions?
Refer to:
1. This document for version-specific changes
2. `README.md` for task usage
3. `.claude/CLAUDE.md` for development guide
4. Circle's USDC docs for EIP-2612/3009 details

---

**Document Version:** 1.0
**Last Updated:** October 2025
**Maintained By:** Transfero Development Team
