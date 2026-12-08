# Module 5 - Lab Exercise: Wallets & Transactions

## Step 1: Installing a wallet

I installed **MetaMask** as a browser extension from the official site (metamask.io) and created a new wallet. MetaMask showed a Secret Recovery Phrase (12 words). I wrote it down on paper and did not share it or take a screenshot of it, because anyone who has it controls the wallet.

My public address:

```
0x1421A3ADcCfF3872B0e0d9A7224f1c509690dfb8
```

![MetaMask](screenshots/1-metamask.png)

![Address](screenshots/2-address.png)

The public address can be shared safely: it is only used to receive funds. It is made from the keys like this: private key → public key (secp256k1) → keccak256 → last 20 bytes.

Something interesting I noticed: the new MetaMask shows addresses for several networks at once (Ethereum, Bitcoin, Solana, Tron, Stellar). They all come from the same recovery phrase. Wallets use the BIP-32/BIP-44 standard to derive different keys from one phrase using different "derivation paths".

---

## Step 2: Inspecting a real Ethereum transaction

I chose **Ethereum** and analysed a real transaction that I received: an ETH transfer from the FixedFloat exchange service to my Binance deposit address.

- Hash: `0x63063cb8043665541b22bfc484916e3f1c97819e9bdbd9f9a269f8807ba92579`
- Link: https://etherscan.io/tx/0x63063cb8043665541b22bfc484916e3f1c97819e9bdbd9f9a269f8807ba92579

![Etherscan overview](screenshots/3-etherscan-overview.png)

![Etherscan details](screenshots/4-etherscan-details.png)

### Decoded fields

| Field | Value | Meaning |
|---|---|---|
| From | `0x4E5B2e1dc63F6b91cb6Cd759936495434C7e972F` | FixedFloat hot wallet (the sender) |
| To | `0x04cb051d9872dad5C10e066E27E44221D478B515` | my Binance deposit address (a normal account, not a contract) |
| Nonce | 2,140,809 | the sender's transaction number. Nonces start at 0, so this is its 2,140,810th transaction, which makes sense for an exchange wallet. Each new transaction must use the next nonce, which prevents replay and keeps the order |
| Value | 0.95272212 ETH | the amount sent (= 952,722,120,000,000,000 wei) |
| Gas limit | 21,000 | the maximum gas the sender allowed |
| Gas price | 0.220590439 gwei | the price actually paid. This is a type 2 (EIP-1559) transaction, so the sender set two limits instead of one price: **max fee** 0.28002172 gwei and **max priority fee** 0.00002172 gwei |
| Data | `0x` (empty) | no function call; see below |

### How the gas was calculated

A simple ETH transfer always uses exactly **21,000 gas**. That is the base cost of any transaction, and no smart contract code runs. So the gas used is 21,000 of 21,000 (100%).

The price per unit of gas (EIP-1559):

```
gas price = base fee + priority fee
          = 0.220568719 + 0.00002172 = 0.220590439 gwei
```

(The priority fee is the tip, and it can't be more than max fee − base fee. Here it was lower, so the full tip was paid.)

```
Fee           = 21,000 × 0.220590439 gwei = 0.000004632399219 ETH  (~$0.007)
Burnt         = 21,000 × 0.220568719 gwei = 0.000004631943099 ETH  (base fee is burned)
To validator  = 21,000 × 0.00002172 gwei  = 0.00000000045612 ETH   (tip)
Saved         = 21,000 × (0.28002172 - 0.220590439) = 0.000001248056901 ETH
```

Almost all of the fee was burned, and the validator got only a tiny tip. "Saved" (Txn Savings on Etherscan) is the money the sender didn't pay: they were ready to pay up to the max fee, but the base fee was lower. All numbers match Etherscan exactly.

### Why the input data is empty

This is a plain ETH transfer to a normal account, so no contract code has to run and `Data` is just `0x`. To show how input data is decoded, I also analysed a **USDC token transfer**, which is a call to the `transfer` function of the USDC contract:

- Hash: `0x32d50d83cb750d36145c91ad2954e8b1120f0e027942585faccb707cde80a8d3`
- `To` is the **USDC contract** (`0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48`), not the person who receives the money
- `Value` = 0 ETH, because no ETH is sent; the tokens are moved inside the contract
- Gas used = 62,260, which is more than 21,000 because the contract code runs (it reads and writes two balances in storage and emits a `Transfer` event)

### Decoding input data (function selector + arguments)

```
0x a9059cbb
   000000000000000000000000 06d18d0e2ba42d64d209a9b23399eba3819e158c   <- argument 1 (32 bytes)
   0000000000000000000000000000000000000000000000000000000032a9f880   <- argument 2 (32 bytes)
```

1. **Function selector**: the first 4 bytes, `0xa9059cbb`. This is the first 4 bytes of `keccak256("transfer(address,uint256)")`. I calculated it in code and got the same value, so the function is `transfer(address to, uint256 amount)`.
2. **Argument 1 (`to`)**: 32 bytes. An address is only 20 bytes, so it has 12 bytes of zeros on the left. Without them: `0x06d18D0e2bA42d64d209A9b23399Eba3819e158c`, which is the real receiver of the tokens.
3. **Argument 2 (`amount`)**: `0x32a9f880` = 850,000,000. USDC has 6 decimals, so this is **850 USDC**.

### Code

`decode-tx.js` uses ethers.js to connect to a public Ethereum node and:
1. gets the transaction (`getTransaction`) and prints its fields
2. gets the receipt (`getTransactionReceipt`, which contains the real gas used and price) and the block (`getBlock`, which contains the base fee), then calculates the fee, the burnt part and the tip
3. splits the USDC transaction's data into the selector and arguments, and checks the selector with `ethers.id("transfer(address,uint256)")`

![Script output](screenshots/5-decode-output.png)

### What changed in the state

This transaction shows the account model from Module 4:
- FixedFloat's account: balance −0.95272212 ETH − fee, and nonce 2,140,809 → 2,140,810
- my deposit address: balance +0.95272212 ETH

After that, Binance moved the money from my deposit address to its own main wallet (the deposit address has already sent several transactions that I didn't make, because Binance holds its keys). On Binance my balance is just a record in their internal database. So the money went from a **decentralized** ledger (Ethereum) into a **centralized** one (Binance), which matches the comparison in Module 1.
