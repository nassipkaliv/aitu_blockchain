# Assignment 1 Defense: Cheat Sheet

**Main idea:** a blockchain is a chain of blocks linked by hashes (M2). Bitcoin stores coins in it (UTXO), and Ethereum stores account state (M4). We saw all of this in a real transaction (M5).

| Module | Weight | What we did |
|---|---|---|
| 1. Theory | 15% | ledgers, immutability, privacy, DApps |
| 2. SHA-256 | 20% | `hash.js`, `avalanche.js`, `birthday.js` + 3 tools |
| 3. Environment | 5% | Node LTS, npm, web3/ethers/crypto-js, `test.js` |
| 4. UTXO/EVM | 30% | UTXO, accounts, security, EVM, gas, optimization |
| 5. Wallet | 30% | MetaMask + transaction analysis + `decode-tx.js` |

---

## Module 1: Theory

**1. Centralized vs distributed ledger**
- **Centralized:** you trust the company. Data is more private, but there is a single point of failure and one target for attackers. Transactions can be reversed.
- **Distributed:** every node checks everything itself, so you trust math and the protocol. It keeps working when some nodes fail. Transactions can't be reversed, and it is slower.
- **BFT: n ≥ 3f+1.** A quorum is 2f+1 nodes, and two quorums overlap in at least f+1 nodes, so the overlap always contains at least one honest node.
- Examples:
  - FTX, Wirecard (trust);
  - Equifax, Bitfinex (confidentiality);
  - Visa 2018, TSB (fault tolerance);
  - Bangladesh Bank, The DAO, Ronin (attacks).

**2. Immutability**
- It is a **probability**: the chance of changing a block drops exponentially with the number of blocks on top of it. This is called the "common prefix" property.
- **Hashes make changes visible:** change a transaction → the Merkle root changes → the block hash changes → every block after it becomes invalid.
- **Consensus makes changes expensive.** Nakamoto's formula is (q/p)^z. With q = 10% and z = 6 the chance is ≈0.02%, which is why people wait for 6 confirmations.
- When it fails:
  - a 51% attack (Ethereum Classic, 2020);
  - the DAO hard fork (2016): the community rewrote history, and people who disagreed stayed on Ethereum Classic.

**3. Transparency vs privacy**
- Addresses are **pseudonymous, not anonymous**.
- **Bitcoin** uses a new address for every payment. **Ethereum** usually uses one address for years, and function calls are visible. Even `private` variables can be read with `getStorage`.
- **Mixers** (CoinJoin, Tornado Cash) hide the **link** between sender and receiver.
- **Stealth addresses** give a new one-time address for every payment (Diffie-Hellman: v·r·G = r·v·G).
- **ZK proofs** prove something without showing the data. Zcash hides everything.

**4. DApp architecture**
- Flow: frontend → wallet (**EIP-1193**, `window.ethereum.request`) → RPC node → smart contract in the EVM.
- Backend: indexer (The Graph), IPFS, oracles.
- The private key never goes to the website. Node types: full, archive, light, RPC.

---

## Module 2: SHA-256

- Input `AITU Blockchain 2026` (20 bytes) → `6c6d7f76…d094`. The result was the same in Node.js, `sha256sum` and an online tool.
- **Why the results are identical:** SHA-256 is a standard (FIPS 180-4) and it is deterministic. A different hash means a different input: `echo` adds `\n` → `9a7bd059…`.
- **Code check:** `"abc"` → `ba7816bf…15ad`, the official NIST test vector.

**Code:**
- `hash.js`: `createHash('sha256').update(data).digest('hex')` gives 64 hex characters = 256 bits.
- `avalanche.js`:
  - `modified[19] ^= 1` uses XOR to flip the last bit: '6' → '7' (2026 → 2027);
  - then it counts how many hash bits are different (Hamming distance).
- `birthday.js`:
  - uses P ≈ 1 − e^(−n²/2N);
  - uses `Math.expm1`, because for tiny x the normal version returned exactly 0 (JS numbers keep only ~16 digits).

**Results:**
- **Avalanche effect:** 1 changed input bit changed **146/256 bits (57%)**, and **50.6%** on average over 160 tests. 50% is ideal; 146 is normal random variation.
- **Collision:** needs about **2¹²⁸** tries because of the birthday paradox, not 2²⁵⁶. Even at 10²¹ hashes/sec that takes about **1.27·10¹⁰ years**, the age of the universe.
- Don't mix them up:
  - preimage attack: 2²⁵⁶ tries;
  - collision: 2¹²⁸ tries.

---

## Module 3: Environment

- Node **v24.16.0 LTS "Krypton"**, npm **11.13.0**, VS Code.
- Commands: `npm init -y` → `npm install web3 ethers crypto-js`.
- `^` in a version allows minor updates but not major ones. `package-lock.json` stores the exact versions.
- Libraries:
  - **web3**: the original Ethereum library;
  - **ethers**: newer and smaller (Provider, Signer, Contract);
  - **crypto-js**: hashes and AES, also works in the browser.
- `test.js` showed:
  - crypto-js gives the same SHA-256 as in Module 2;
  - ethers and web3 give the same **Keccak-256**, Ethereum's hash, which is different from SHA-256;
  - 1 ETH = 10¹⁸ wei.
- **`npm audit`:** 21 vulnerabilities, in the nested packages `ws` and `zod`. I didn't run `--force`, because it would downgrade the libraries and break the code.

---

## Module 4: UTXO, Accounts, EVM

- **UTXO:** there are no balances, only unspent outputs. A UTXO is spent completely, and the rest comes back as change. **Fee = inputs − outputs.**
- **P2PKH:** `OP_DUP OP_HASH160 <hash> OP_EQUALVERIFY OP_CHECKSIG` checks that the public key matches the address and the signature is valid.
- UTXOs are easy to validate **in parallel** and without global state (stateless).
- **Accounts:** an EOA is controlled by a private key, a contract is controlled by its code. Each account has 4 fields:
  - nonce (replay protection);
  - balance;
  - storageRoot;
  - codeHash.
- **Security:**
  - replay: spent inputs in UTXO, nonce + chainId (EIP-155) in accounts;
  - malleability: SegWit / low-s;
  - double spend: the same outpoint or the same nonce;
  - reentrancy: The DAO;
  - state bloat: Ethereum storage is kept forever.
- **EVM:**
  - stack machine (1024 × 256-bit);
  - `(2+3)*4` = `6002600301600402`, 17 gas;
  - "Stack too deep" because only the top 16 items are reachable.
- **Gas:**
  - base cost 21,000;
  - SLOAD 2,100 / 100 (cold/warm);
  - a new SSTORE costs ~20,000, because it is stored forever on every node and the state trie must be updated.
- **REVERT** refunds the remaining gas. **INVALID** and out of gas consume all gas.
- **Optimization:** array → event, `immutable` owner, custom error. **~53k → ~27.5k gas (2× cheaper).**

---

## Module 5: Wallet & Transaction

- **MetaMask**, address `0x1421…0dfb8`. The seed phrase is only on paper.
- Address = the last 20 bytes of keccak256(public key).
- One seed phrase gives addresses on different networks (BIP-32/39/44).
- **Transaction:** FixedFloat → my Binance deposit address, **0.95272212 ETH**.
  - nonce 2,140,809, because it is an exchange wallet;
  - gas limit 21,000;
  - data `0x`.
- **Gas:**
  - a simple ETH transfer uses exactly 21,000;
  - price = base 0.220568719 + tip 0.00002172 = **0.220590439 gwei**;
  - fee = 21,000 × price = **0.000004632399219 ETH**;
  - the base fee is **burned**, the tip goes to the validator. Everything matched Etherscan.
- **Input data** (I used a USDC transfer, because my transaction's data is empty):
  - `0xa9059cbb` = the first 4 bytes of keccak256("transfer(address,uint256)");
  - argument 1: the recipient address, padded with 12 zero bytes to 32 bytes;
  - argument 2: `0x32a9f880` = 850,000,000 = **850 USDC** (6 decimals).
- In the USDC transaction:
  - `To` is the **contract**, not the recipient;
  - value = 0;
  - gas used = 62,260, because contract code runs.
- **`decode-tx.js`:**
  - `getTransaction` (fields) + `getTransactionReceipt` (gasUsed) + `getBlock` (baseFee);
  - data slices: `slice(0,10)`, `slice(10,74)`, `slice(74,138)`.

---

## Common Questions

- **Why wait for 6 confirmations?** (q/p)^z becomes very small.
- **Is immutability 100%?** No: 51% attacks and hard forks can break it.
- **Why are all the hashes identical?** SHA-256 is a standard and it is deterministic.
- **Why is a collision at 2¹²⁸?** The number of pairs grows as n², so a match is expected at n ≈ √N.
- **Where is the balance in Bitcoin?** The wallet adds up your UTXOs.
- **Why do we need a nonce?** It sets the transaction order and protects against replay.
- **Why is SSTORE expensive?** Data is stored forever on every node.
- **Why exactly 21,000 gas?** It is a simple transfer, so no contract code runs.
- **Where does the base fee go?** It is burned (EIP-1559).
- **What is a function selector?** The first 4 bytes of keccak256 of the function signature.
- **Why isn't the transaction from your MetaMask?** The wallet is new and empty, so I used a real transaction I received on Binance.
- **Why is Keccak different from SHA3?** The final SHA-3 standard changed the padding. `web3.utils.sha3` actually computes Keccak-256.

---

## Live Demo

```
cd module2-crypto && node hash.js && node avalanche.js && node birthday.js
cd ../blockchain-dev-env && node test.js
cd ../module5-wallet-tx && node decode-tx.js   # if the first RPC node returns no receipt, it asks the backup node
```
