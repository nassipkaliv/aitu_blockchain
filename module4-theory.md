# Assignment 1 - Module 4: UTXO, Account Model, EVM and Smart Contracts

## 1. Bitcoin's UTXO Model

UTXO means **Unspent Transaction Output**. Bitcoin has no accounts or balances. Coins exist only as outputs of earlier transactions, and each output has an amount and a locking script (`scriptPubKey`). A transaction spends some existing UTXOs as **inputs** and creates new **outputs**. A UTXO is always spent completely, so the rest is sent back to the owner as **change**. Fee = inputs − outputs.

### UTXO flow diagram

```
     Tx1                      Tx2                               Tx3
+--------------+     +--------------------------+     +-----------------------------+
| out0: 1.0 BTC|---->| in: Tx1:0 (Alice, 1.0)   |     | in: Tx2:0 (Bob, 0.3)        |
|   -> Alice   |     | out0: 0.30 -> Bob        |---->| in: Tx0:1 (Bob, 0.2)        |
+--------------+     | out1: 0.69 -> Alice      |     | out0: 0.450 -> Carol        |
                     |       (change)           |     | out1: 0.049 -> Bob (change) |
                     | fee: 0.01                |     | fee: 0.001                  |
                     +--------------------------+     +-----------------------------+

Spent: Tx1:0, Tx2:0, Tx0:1
Still unspent (UTXO set): Tx2:1 (Alice), Tx3:0 (Carol), Tx3:1 (Bob)
```

### Script validation steps

To spend an output, the input provides `scriptSig`. The node runs it first, then the output's `scriptPubKey`. If `true` is left on the stack, the spend is valid. Example for P2PKH:

```
scriptPubKey: OP_DUP OP_HASH160 <pubKeyHash> OP_EQUALVERIFY OP_CHECKSIG
scriptSig:    <sig> <pubKey>
```

| Step | Operation | Stack |
|---|---|---|
| 1 | push sig, push pubKey | sig, pubKey |
| 2 | OP_DUP | sig, pubKey, pubKey |
| 3 | OP_HASH160 | sig, pubKey, hash(pubKey) |
| 4 | push pubKeyHash | sig, pubKey, hash(pubKey), pubKeyHash |
| 5 | OP_EQUALVERIFY (the public key matches the address) | sig, pubKey |
| 6 | OP_CHECKSIG (the signature is valid for this transaction) | true |

The node also checks that the input exists in the UTXO set (it isn't spent yet) and that inputs ≥ outputs.

### Parallelism and stateless validation

To check one input, a node only needs the transaction and the UTXO it spends. It doesn't need any global "balance". Because of this:
- **parallelism**: signatures of different inputs and transactions can be checked at the same time on many CPU threads (Bitcoin Core does this), and a double spend is easy to detect, because it is the same outpoint used twice
- **stateless validation**: the result of a script depends only on the transaction and the spent output, so if it is valid once, it stays valid. This allows caching and compact proofs (SPV, Utreexo)

In Ethereum, a transaction can change any contract's storage, so transactions have to be executed one by one.

---

## 2. Ethereum's Account Model

In Ethereum the state is a table **address → account**. A transaction changes the numbers in the accounts directly: when Alice sends 1 ETH to Bob, Alice's balance goes down by 1 ETH plus the fee, Bob's goes up by 1 ETH, and Alice's nonce goes up by 1.

### EOA vs Contract account

| | EOA | Contract account |
|---|---|---|
| Controlled by | a private key | its code |
| Has code / storage | no | yes |
| Can start a transaction | yes | no, it only reacts to calls |
| Example | a MetaMask wallet | an ERC-20 token, Uniswap |

### Account fields

- **nonce**: for an EOA, the number of transactions it has sent. Each transaction must use the next nonce, which protects against replay. For a contract, it is the number of contracts it has created.
- **balance**: ETH in wei (1 ETH = 10^18 wei).
- **storageRoot**: the root hash of the account's storage trie (slot → value). For an EOA, it is the hash of an empty trie.
- **codeHash**: keccak256 of the contract's bytecode. For an EOA, it is the hash of empty data.

### JSON examples

EOA (example values):

```json
{
  "nonce": 5,
  "balance": "1500000000000000000",
  "storageRoot": "0x56e81f171bcc55a6ff8345e692c0f86e5b48e01b996cadc001622fb5e363b421",
  "codeHash": "0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470"
}
```

Contract account (example values; the contract's storageRoot and codeHash are shortened):

```json
{
  "nonce": 1,
  "balance": "0",
  "storageRoot": "0x2c6b1a0b...8a9b",
  "codeHash": "0x7d3e9f1a...2d4e"
}
```

The two long hashes in the EOA example are real constants: the hash of an empty trie and the hash of empty code. A contract has its own values for these fields.

---

## 3. Security Implications (UTXO vs Account)

**Replay.** In UTXO, the same transaction can't be replayed on the same chain, because its inputs are already spent. After a chain split it is possible, which is why Bitcoin Cash (2017) added `SIGHASH_FORKID`. In the account model, the **nonce** stops replay on the same chain. After the ETH/ETC split, **EIP-155** added the `chainId` to signatures to stop replay between chains.

**Malleability.** Before SegWit, the Bitcoin txid included the signatures, and anyone could slightly change a signature (for example replace s with n − s) to get a new txid for the same valid transaction. This confused wallets (Mt. Gox, 2014) and blocked the Lightning Network. **SegWit (2017)** moved signatures out of the txid. Ethereum requires "low s" signatures (EIP-2), and the nonce makes sure the same action can't happen twice.

**Double-spend.** In UTXO, two transactions spending the same outpoint conflict, and only one can be confirmed. In the account model, two transactions with the same nonce conflict. This is also how "Speed up" and "Cancel" work in MetaMask: they resend the same nonce with a higher fee. In both models, waiting for confirmations or finality protects against reorgs.

**Smart contract attack surface.** Bitcoin Script is limited on purpose: no loops, no state, so there are few places for bugs. Ethereum is Turing-complete, and contracts share state and call each other. This allows bugs like **reentrancy** (The DAO, 2016: the contract sent ETH before updating the balance), access control mistakes (Parity wallet, 2017), front-running, and loops that run out of gas. The code is public and usually can't be changed.

**State bloat and scalability.** Bitcoin nodes keep only the UTXO set; old blocks can be pruned. The set grows when many small outputs are created. In Ethereum, every new storage slot stays in the state forever, so the state keeps growing and gets slower to read. That's one reason storage is expensive. UTXO is easier to validate in parallel, while the account model is more compact and simpler for smart contracts.

| | UTXO (Bitcoin) | Account (Ethereum) |
|---|---|---|
| Replay | inputs are spent; fork needs extra protection | nonce + chainId |
| Malleability | problem before SegWit | low-s rule + nonce |
| Double-spend | same outpoint twice | same nonce twice |
| Contract risks | small (simple Script) | large (Turing-complete) |
| State growth | UTXO set, can prune | all accounts + storage, permanent |
| Parallel validation | easy | hard |

---

## 4. EVM Architecture

### Bytecode execution

Solidity is compiled into **bytecode**, a list of 1-byte opcodes. The EVM has a **program counter (PC)**, and in a loop it reads the opcode at the PC, deducts its gas, executes it, and moves to the next opcode (or jumps). It stops at `STOP`, `RETURN`, `REVERT` or an error. The first 4 bytes of calldata (the function selector) decide which function's code runs.

The EVM uses these data areas:
- **stack**: for calculations, up to 1024 items of 256 bits
- **memory**: temporary, cleared after the call
- **storage**: permanent state of the contract
- **calldata**: read-only input

### Stack-based model

There are no registers. Each opcode takes its arguments from the top of the stack and pushes the result back. Example: `(2 + 3) * 4`

| Opcode | Stack | Gas |
|---|---|---|
| PUSH1 2 | 2 | 3 |
| PUSH1 3 | 2, 3 | 3 |
| ADD | 5 | 3 |
| PUSH1 4 | 5, 4 | 3 |
| MUL | 20 | 5 |

Bytecode: `6002600301600402`, total 17 gas. Only the top 16 stack items can be reached (DUP1–16, SWAP1–16), which causes Solidity's "Stack too deep" error.

### Gas metering rules

- Every transaction costs **21,000** gas, plus calldata (16 gas per non-zero byte, 4 per zero byte).
- Every opcode has a cost, which is taken **before** it runs: ADD = 3, MUL = 5, SLOAD = 2,100 (first access) or 100 (later), SSTORE = up to 22,100.
- Memory gets more expensive as it grows (the cost is quadratic).
- If gas runs out, all changes are reverted and the gas is lost.
- Unused gas is returned to the sender.

### Error handling

| Error | When | Changes | Gas |
|---|---|---|---|
| `REVERT` | `require`, `revert`, custom errors, `assert`/overflow (Solidity ≥ 0.8) | undone | unused gas is returned, plus an error message |
| `INVALID` opcode | an invalid instruction | undone | all gas is consumed |
| Out of gas | not enough gas | undone | all gas is consumed |

---

## 5. Smart Contracts

### Gas cost model

```
fee = gasUsed × (baseFee + priorityFee)
```

The **baseFee** is set by the network and burned, and the **priorityFee** is the tip for the validator (EIP-1559). Example: an ETH transfer uses 21,000 gas, so at 10 + 2 gwei it costs 21,000 × 12 = 252,000 gwei = 0.000252 ETH.

### How storage works

Each contract has 2^256 slots of 32 bytes. Variables get slots in the order they are declared, and small types share one slot:

```solidity
uint256 a;                        // slot 0
uint128 b;                        // slot 1
uint128 c;                        // slot 1 (packed with b)
mapping(address => uint256) bal;  // bal[x] is stored at keccak256(x, 2)
```

### Why storage writes are expensive

A new storage write costs **20,000 gas**, while a memory write costs **3 gas**:
1. Storage is kept **forever** on every node, and nobody pays for it again later.
2. Each change updates the Merkle Patricia Trie (new hashes up to the `stateRoot`) and writes to disk.
3. It makes the state bigger, which makes every node slower.

### Inefficient → optimized code

```solidity
// INEFFICIENT
contract DonationsBad {
    address public owner;            // never changes, but it is in storage
    uint256[] public donations;      // full history in storage
    uint256 public total;

    constructor() { owner = msg.sender; }

    function donate() external payable {
        require(msg.value > 0, "Donation must be greater than zero");
        donations.push(msg.value);   // new storage slot every time
        total += msg.value;
    }
}
```

```solidity
// OPTIMIZED
contract DonationsGood {
    address public immutable owner;  // stored in bytecode, not storage
    uint256 public total;

    error ZeroDonation();
    event Donated(address indexed donor, uint256 amount);

    constructor() { owner = msg.sender; }

    function donate() external payable {
        if (msg.value == 0) revert ZeroDonation();  // cheaper than a string
        total += msg.value;
        emit Donated(msg.sender, msg.value);         // history in logs, not storage
    }
}
```

| Change | Saving |
|---|---|
| `donations.push` → `emit` event | a new slot plus the length update costs ~27,000 gas; an event costs ~1,400 |
| `owner` → `immutable` | read for ~3 gas instead of 2,100 |
| `require` string → custom error | smaller bytecode, cheaper revert |

One `donate()` call costs about **53,000 gas** in the first version and about **27,500 gas** in the second, so it is about **2 times cheaper**.

---

## References

- A. Antonopoulos, *Mastering Bitcoin*
- G. Wood, *Ethereum Yellow Paper*
- ethereum.org documentation (EVM, gas, accounts)
- Solidity documentation: storage layout
