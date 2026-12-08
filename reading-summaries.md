# Reading Summaries

## 1. Mastering Bitcoin (Andreas M. Antonopoulos, David A. Harding)

*Mastering Bitcoin* is a technical book about how Bitcoin works inside. It starts with simple examples (Alice buys a coffee from Bob) and gradually goes down to the level of bytes, keys and scripts. I mostly read the parts about keys, transactions, the blockchain and mining, because they were the most useful for this assignment.

### Main ideas

**Keys and addresses.** A private key is just a random 256-bit number. The public key is calculated from it with elliptic curve multiplication on the secp256k1 curve (K = k·G). This is a one-way operation: you can't get the private key back from the public key. An address is a hash of the public key (SHA-256, then RIPEMD-160), encoded in Base58Check for old addresses (starting with `1`) or Bech32 for SegWit addresses (starting with `bc1`).

**Wallets.** A wallet doesn't store coins; it stores keys. Modern wallets are HD wallets (BIP-32): all keys are derived from one seed. The seed is shown to the user as 12 or 24 words (BIP-39), and different accounts and coins use different derivation paths (BIP-44). This explains why my MetaMask showed Ethereum, Bitcoin and Solana addresses from one recovery phrase.

**Transactions.** Bitcoin has no balances, only UTXOs. A transaction spends whole outputs and creates new ones, with change going back to the sender, and the fee is inputs − outputs. Outputs are locked with a script (Script language), and inputs unlock them. The book explains P2PKH, P2SH, multisig, time locks, and newer types like SegWit and Taproot. I used this for the UTXO and script validation part of Module 4.

**Network.** Bitcoin is a peer-to-peer network where nodes send transactions and blocks to each other (gossip). Full nodes check everything themselves. Light (SPV) nodes only download block headers and use Merkle proofs. Unconfirmed transactions wait in the mempool.

**Blockchain.** Each block header (80 bytes) contains the hash of the previous block and the Merkle root of all transactions. Changing anything in an old block breaks all the hashes after it. I used this idea in Module 1 when explaining immutability.

**Mining and consensus.** Miners search for a nonce so that the block hash is below the target (Proof of Work). The difficulty adjusts every 2016 blocks to keep about 10 minutes per block. The miner gets the block reward (it halves every 210,000 blocks) plus fees. The total supply is limited to 21 million BTC. Nodes always follow the chain with the most work, which solves forks and prevents double spending.

**Security.** The main message is "your keys, your coins". If you lose your keys, you lose your money, and nobody can restore it. The book recommends backups of the seed, hardware wallets, and multisig for large amounts.

**Second layer.** Payment channels and the Lightning Network allow fast and cheap payments off-chain, and only the opening and closing transactions go on the blockchain.

### What I learned

Before reading I thought that a wallet "contains" bitcoins. Now I understand that coins only exist as UTXOs on the blockchain, and the wallet only has keys that can sign transactions. I also understood why Bitcoin's Script is so limited: it's on purpose, to make it safe. The book is easy to read, and the examples with real transactions helped a lot.

---

## 2. Ethereum Yellow Paper (Gavin Wood)

The *Yellow Paper* is the formal technical specification of Ethereum. Unlike Mastering Bitcoin, it is written in mathematical notation. It defines exactly how every Ethereum client must work, so that different programs (Geth, Nethermind, Besu…) get the same result. The newer versions describe Ethereum after The Merge, so the Proof of Work part was removed.

### Main ideas

**Ethereum as a state machine.** The main formula of the paper is

```
σ(t+1) = Υ(σ(t), T)
```

The new world state σ(t+1) is the result of applying the state transition function Υ to the old state σ(t) and a transaction T. A block is just a group of transactions applied one after another.

**World state and accounts.** The world state is a mapping from addresses to accounts, stored in a Merkle Patricia Trie. Its root hash (`stateRoot`) is in every block header. Each account has 4 fields: **nonce, balance, storageRoot, codeHash**. An account with empty code is an EOA; an account with code is a contract. I used this in Module 4.

**Transactions.** A transaction contains: type, nonce, gas limit, fee fields (gas price, or max fee and max priority fee for EIP-1559), `to`, value, data (or init code for contract creation), chainId, and the signature (v, r, s). These are the same fields I decoded in Module 5.

**Blocks.** A block header has the parent hash, `stateRoot`, `transactionsRoot`, `receiptsRoot`, a bloom filter for logs, block number, gas limit, gas used, timestamp, base fee and more. Because the header contains the state root, every block commits to the whole state, not only to the transactions.

**Gas and payment.** Before execution, the sender must have enough ETH for `gasLimit × maxFee + value`. First the intrinsic gas is charged (21,000 plus calldata), then every operation costs gas. Unused gas is returned, the base fee is burned, and the tip goes to the block proposer. Appendix G has the full table of gas costs.

**Transaction execution.** During execution the paper keeps a "substate": created logs, touched accounts, the refund counter, and accessed addresses and storage slots (for cold/warm gas costs). If execution fails, the state is reverted but the gas is still paid.

**Contract creation and message calls.** A new contract's address is calculated from the sender's address and nonce (or from a salt with CREATE2). The init code runs once and returns the code that will be stored. A message call runs the code of the called account with the given input data.

**EVM.** The EVM is a stack machine with 256-bit words, a stack of at most 1024 items, memory, and storage. Its machine state contains the remaining gas, the program counter, memory and the stack. The paper lists the exceptional halting conditions: not enough gas, invalid instruction, stack underflow or overflow, invalid jump destination, and others. Appendix H describes every opcode with its gas cost and its effect on the stack.

**Appendices.** RLP encoding (how data is serialized), the Merkle Patricia Trie, precompiled contracts (ecrecover, SHA-256, etc.), the fee schedule and the instruction set.

### What I learned

The Yellow Paper was much harder to read than Mastering Bitcoin because of the formulas and Greek letters. It helped to read it together with ethereum.org and to compare it with real data (for example, the account fields and transaction fields I saw on Etherscan). The most important thing I understood is that Ethereum is a deterministic state machine: if every node starts with the same state and applies the same transactions, everybody gets the same new state, and gas makes sure that every computation finishes.

---

## Bitcoin vs Ethereum: comparing the two readings

| | Mastering Bitcoin | Yellow Paper |
|---|---|---|
| Type | book for developers, many examples | formal specification, mathematics |
| Model | UTXO, limited Script | accounts, Turing-complete EVM |
| Main goal | digital money | a "world computer" for smart contracts |
| Difficulty for me | easy to medium | hard |
