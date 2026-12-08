# Assignment 1 - Module 1: Introduction to Blockchain Technology

## Question 1: Distributed ledger vs centralized ledger

A ledger is basically a record of transactions. From this record we can find the current state, for example how much money each person has.

In a **centralized ledger** one organization owns the database and decides which transactions are valid. A good example is a bank. The bank can have backups and several servers, but all of them are controlled by the same bank, so in the end there is only one owner.

In a **distributed ledger** a copy of the same ledger is stored on many computers (nodes) that belong to different people or companies. There is no main node. Nodes agree on new transactions using a consensus algorithm (Proof of Work, Proof of Stake, BFT). A blockchain is one type of distributed ledger: transactions are grouped into blocks, and the blocks are linked with hashes.

```
     Centralized                          Distributed

  user   user   user                 node ------- node
    \     |     /                     |  \       /  |
     \    |    /                      |    \   /    |
    +-----------+                     |    /   \    |
    |   Bank    |                     |  /       \  |
    |  server   |                    node ------- node
    +-----------+
  one owner decides              every node has a copy and
  everything                     checks all transactions
```

### Trust

With a centralized ledger we have to trust the organization. We can't check their database ourselves; we only see what they show us, for example a bank statement. If the company lies or makes a mistake, we find out only later, through audits or in court.

With a distributed ledger we don't need to trust one company. Every full node checks every transaction itself, so we trust the rules of the protocol and cryptography instead. There is still an assumption, though. In Bitcoin, more than 50% of the mining power must be honest. In BFT systems, the number of bad nodes f must satisfy n ≥ 3f + 1.

Examples:
1. **FTX (2022)**: people trusted the exchange's internal records, but around $8 billion of customer money was missing and nobody outside could see it.
2. **Wirecard (2020)**: €1.9 billion shown in the company's accounts didn't actually exist.
3. **Bitcoin**: anyone can run a full node and check every transaction since 2009, including that the total supply never goes over 21 million.

### Confidentiality

Centralized systems are better here. Data is visible only to the company and the people who have access, and banks are also required by law to keep data secret. The problem is that all the data is in one place, so one hack can leak everything.

Public blockchains are the opposite. Every node has to see a transaction to check it, so all transactions are public forever. Addresses are not names, but users are only pseudonymous, not anonymous: if someone links your address to you, they can see your whole history. Private blockchains like Hyperledger Fabric or R3 Corda solve this by sharing data only with the participants.

Examples:
1. **Equifax (2017)**: a breach of one centralized database leaked the data of about 147 million people.
2. **Bitfinex hack (2016)**: the stolen bitcoins were traced on the public blockchain. In 2022 the police caught the people who laundered them and seized about 94,000 BTC.
3. **R3 Corda**: banks use it because a transaction is sent only to the parties involved, not to everyone.

### Fault tolerance

A centralized system can survive a server crash if it has backups, but it still has a single point of failure. If the company's main system gets a bug or a bad update, everything stops. It also can't protect against the owner itself acting badly.

A distributed ledger keeps working even if some nodes go offline or act maliciously. This is called Byzantine fault tolerance. For BFT protocols the rule is n ≥ 3f + 1. The system needs answers from 2f + 1 nodes to make a decision, and any two groups of that size overlap in at least (2f+1) + (2f+1) - (3f+1) = f + 1 nodes. So at least one honest node is in both groups, and two different decisions can't both be accepted.

A small calculation: suppose each node fails independently with probability 5%.
- 4 nodes that can lose 1: the system fails with probability ≈ 1.4%
- 100 nodes that can lose 33: the system fails with probability ≈ 10^-19

So more independent nodes means a much more reliable system. The downside is speed: Bitcoin does around 7 transactions per second, while Visa does thousands.

Examples:
1. **Visa Europe (June 2018)**: a broken switch in one data center caused around 5 million card payments to fail.
2. **TSB Bank (2018)**: a failed IT migration locked about 1.9 million customers out of their accounts for weeks.
3. **Bitcoin**: it has run since 2009 almost without downtime. There were only two serious problems (in 2010 and 2013), and both were fixed within hours.

### Attack surface

In a centralized system the attacker has one main target: the company's servers or admin accounts. If they get in, they control everything. On the other hand, the company can reverse fraudulent transactions.

A blockchain has no single server to hack, but it has other kinds of attacks: 51% attacks, Sybil and eclipse attacks on the network, bugs in smart contracts, stolen private keys and hacked bridges. Also, transactions can't be reversed, so stolen funds are usually gone for good.

Examples:
1. **Bangladesh Bank (2016)**: hackers used stolen SWIFT credentials and stole $81 million.
2. **The DAO (2016)**: a bug in a smart contract let a hacker take about 3.6 million ETH.
3. **Ronin bridge (2022)**: 5 of its 9 validator keys were stolen and $625 million was lost. This shows that a "distributed" system with only a few validators is almost centralized.

### Summary

| | Centralized | Distributed |
|---|---|---|
| Trust | trust the company | trust the protocol and math |
| Confidentiality | high | low (on public chains) |
| Fault tolerance | single point of failure | works even if some nodes fail |
| Attack surface | one main target | many different types of attacks |
| Speed | fast | slower |
| Reversing transactions | possible | not possible |

---

## Question 2: Immutability

Immutability means that once data is written to the blockchain and has enough confirmations, it practically can't be changed or deleted. This is not a 100% guarantee. Technically anyone can change the data on their own computer, but the rest of the network won't accept the change. So a more exact definition is:

> A transaction is immutable if the probability that it will be changed or removed from the chain becomes extremely small as more blocks are added on top of it. In research papers this is called the "common prefix" property: the probability decreases exponentially with the number of blocks k.

Immutability comes from two things:
1. **Hash functions** make any change *visible* (tamper-evident).
2. **Consensus** (PoW or PoS) makes changing the chain too *expensive*.

### How hash functions help

A hash function like SHA-256 takes any input and returns a fixed 256-bit output. Its important properties are:
- the same input always gives the same hash
- you practically can't recover the input from the hash (preimage resistance)
- you practically can't find two inputs with the same hash (collision resistance)
- if you change even one bit of the input, the hash changes completely (avalanche effect)

In Bitcoin, each block header contains the hash of the previous block. All the transactions in a block are also combined into one hash called the Merkle root, which is stored in the header too.

```
 +-----------------+     +-----------------+     +-----------------+
 | Block 100       |     | Block 101       |     | Block 102       |
 | prev hash: ...  |<----| prev hash:      |<----| prev hash:      |
 | merkle root     |     |   H(Block 100)  |     |   H(Block 101)  |
 | nonce           |     | merkle root     |     | merkle root     |
 +-----------------+     +-----------------+     +-----------------+
```

Merkle tree:

```
               Merkle root
              /           \
         H(H1+H2)       H(H3+H4)
         /     \         /     \
       H1      H2      H3      H4
       |       |       |       |
      Tx1     Tx2     Tx3     Tx4
```

Here is what happens if someone changes Tx1 in block 100:

Tx1 changes → H1 changes → the Merkle root changes → the hash of block 100 changes → block 101 now has the wrong "prev hash" → block 101 becomes invalid → so does block 102, and so on.

To hide the change, the attacker would need a different transaction with exactly the same hash, which takes around 2^256 tries. That is impossible. The only real option is to redo the Proof of Work for block 100 and every block after it, and to do it faster than the rest of the network.

Nakamoto's whitepaper calculates how likely this is. Say the attacker has a share q of the mining power, the honest miners have p = 1 - q, and the attacker is z blocks behind. Then the chance to catch up is roughly:

P = (q/p)^z   (when q < p)

Example: an attacker with 10% of the power who is 6 blocks behind has (0.1/0.9)^6 ≈ 0.000002. The more exact formula in the whitepaper gives about 0.02%. That's why people usually wait for 6 confirmations in Bitcoin.

But if q > 50%, the attacker always catches up eventually, and that's where immutability breaks.

### When immutability fails

**1. 51% attack**

Someone who controls more than half of the mining power can do a double spend:
1. Send coins to an exchange. The transaction gets into the public chain.
2. At the same time, secretly mine their own chain where the same coins are sent back to themselves.
3. Once the exchange credits the deposit, withdraw the money.
4. Publish the secret chain. It's longer, so all nodes switch to it, and the deposit transaction disappears.

```
public:  B100 - B101 (pay exchange) - B102 - B103
            \
secret:      B101' (pay myself) - B102' - B103' - B104'   <- longer, wins
```

This really happened to Ethereum Classic in August 2020 (thousands of blocks were reorganized and around $5.6M was double spent) and to Bitcoin Gold in 2018 (about $18M). Small coins are easier to attack because you can simply rent the mining power.

**2. Hard fork (The DAO)**

In 2016 a hacker used a bug in The DAO smart contract to take around 3.6 million ETH. The Ethereum community decided to do a hard fork (at block 1,920,000) that moved the stolen funds to a contract where investors could get them back. So the history was basically changed by agreement of the community. People who didn't agree kept using the old chain, which is now Ethereum Classic. This shows that immutability depends on people too, not only on math.

Another example: in 2010 a bug in Bitcoin let someone create 184 billion BTC in one transaction. Developers released a fix within a few hours, and the network switched to a chain without that block.

---

## Question 3: Transparency vs privacy

Public blockchains have to be transparent, because every node must check every transaction. That is bad for privacy. Addresses don't show names, but if someone finds out one of your addresses (for example from an exchange that did KYC), they can see all your transactions, past and future.

I think both sides matter. Transparency lets anyone check the system without trusting anyone. Privacy is needed too: companies don't want to show their salaries, and people don't want everyone to know how much money they have.

### Bitcoin vs Ethereum

In Bitcoin you can see inputs, outputs, amounts, addresses and fees. But Bitcoin uses the UTXO model, and wallets usually create a new address for every payment and send the change to another new address, so the money is a bit harder to follow. Analysis companies still use tricks like "all inputs of one transaction belong to the same person".

Ethereum is even more transparent. People usually use one address for everything (ETH, tokens, NFTs, DeFi), and many have an ENS name like vitalik.eth. Transactions also show which smart contract function was called and with which parameters. Even variables marked `private` in Solidity can be read by anyone straight from storage:

```js
await provider.getStorage(contractAddress, 0); // reads storage slot 0 of the contract
```

| | Bitcoin | Ethereum |
|---|---|---|
| Addresses | a new address for each payment | one address used for years |
| What you can see | amounts, addresses | amounts, addresses, function calls, contract data |
| Contract storage | almost none | fully public |
| Ease of analysis | harder | easier |

### Mixers

A mixer breaks the link between who sent the money and who received it.

- **Centralized mixers**: you send coins to a service and get other coins back. You have to trust the owner.
- **CoinJoin (Bitcoin)**: several people make one transaction together, with outputs of the same size. If 5 people each get 0.1 BTC, an observer can only guess which output belongs to whom, with a 1/5 chance.
- **Tornado Cash (Ethereum)**: you deposit a fixed amount (for example 1 ETH) together with a secret. Later you withdraw to a new address and prove with a zero-knowledge proof that you made one of the deposits, without showing which one. If the pool has 1,000 deposits, the chance of guessing yours is 1/1000.

So mixers don't hide that the transactions happened; they hide the connection between them.

### Stealth addresses

Normally, if you post one address (for donations, for example), everyone can see every payment to it. With stealth addresses the receiver publishes a special "meta-address", and the sender generates a new one-time address for every payment using elliptic curve math (Diffie-Hellman):

- The receiver has two keys: a spend key S = s·G and a view key V = v·G.
- The sender picks a random r, publishes R = r·G, and sends the money to P = S + H(r·V)·G.
- The receiver computes H(v·R), which is the same value (because v·r·G = r·v·G). This lets the receiver find the payment and spend it with the private key s + H(v·R).

As a result, nobody can link payments to the same receiver. Amounts and senders are still visible, though. Stealth addresses are used in Monero, and there are standards for them in Ethereum (ERC-5564) and Bitcoin (BIP-352).

### Zero-knowledge proofs

A ZK proof lets you prove that something is true without showing the data behind it, for example "I have enough money for this payment" without showing your balance.

- Zcash shielded transactions hide the sender, the receiver and the amount. The proof shows that the coins exist, belong to the sender and weren't spent before, and that inputs = outputs + fee.
- ZK proofs can also be used for identity, like proving you are over 18 without showing your passport.
- zk-rollups (zkSync, Starknet) use ZK proofs too, but for scaling, not privacy: their data is still public.

In my opinion, ZK proofs are the best solution, because the network can still verify that everything is correct without seeing the data.

| | Hides sender | Hides receiver | Hides amount |
|---|---|---|---|
| Normal transaction | no | no | no |
| CoinJoin / Tornado Cash | the link is hidden | the link is hidden | no |
| Stealth address | no | yes | no |
| Zcash (ZK) | yes | yes | yes |

---

## Question 4: DApp architecture

A DApp (decentralized application) is an application whose main logic and data live in smart contracts on the blockchain, not on a company's server. Users connect with their own wallet and sign transactions themselves. In practice most DApps are a mix: the important parts are on-chain and everything else is off-chain.

```
                User
                 |
          +-------------+
          |  Frontend   |  (website + ethers.js)
          +-------------+
            |         |
            v         v
   +------------+   +----------------+
   |   Wallet   |   |    Backend     |
   | (MetaMask) |   | (indexer, DB,  |
   +------------+   |  IPFS)         |
            |       +----------------+
            |         |
            v         v
   +----------------------------------+
   |  Node (RPC: Infura / own node)   |
   +----------------------------------+
                 |
   +----------------------------------+
   |  Blockchain: smart contracts     |
   |  (executed by the EVM)           |
   +----------------------------------+
```

### Smart contract layer

This is the main part. A smart contract is code deployed to the blockchain. It stores data (for example token balances) and has functions that anyone can call. Every node runs the same code, so the result is the same everywhere. Contracts also emit events (for example `Transfer`) that the frontend and backend can listen to.

Smart contracts have some limitations:
- storage is expensive
- contracts can't call external APIs, so they need oracles like Chainlink
- once deployed, the code can't be changed (unless a proxy pattern is used)

### Off-chain backend

A blockchain is not a good database. For example, to show "all my transactions" you would need to go through millions of blocks. So DApps also use a backend:
- indexers (like The Graph) that listen to events and save them into a normal database
- IPFS for big files like NFT images (only the hash goes on-chain)
- oracles that bring outside data, such as prices, to the blockchain

The backend should not hold users' keys or money. If it breaks, the UI may show wrong data, but the funds should stay safe.

### Frontend

The frontend is the website the user sees. It reads data from the blockchain (with `eth_call`, which is free), prepares transactions and asks the wallet to sign them. Common libraries are ethers.js and web3.js. The frontend encodes function calls using the ABI: for example, `transfer(address,uint256)` becomes the selector `0xa9059cbb` followed by the arguments.

The frontend is also a weak point. In 2022 hackers took over Curve Finance's DNS and replaced the website, so users signed malicious transactions even though the smart contracts themselves were fine.

### Wallets (EIP-1193)

The wallet keeps the private key and signs transactions; the key never goes to the website. EIP-1193 is the standard for how a website talks to a wallet: the wallet adds a `window.ethereum` object that has a `request()` method and events.

```js
// ask the user to connect
const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });

// react when the user changes account or network
window.ethereum.on("accountsChanged", (accounts) => console.log(accounts[0]));
window.ethereum.on("chainChanged", () => window.location.reload());
```

The main methods are:
- `eth_requestAccounts`: connect to the wallet
- `eth_chainId`: find out which network is selected
- `eth_sendTransaction`: sign and send a transaction
- `personal_sign`: sign a message, for example to log in

### Nodes

Nodes store the blockchain and process transactions. There are several kinds:
- **Full node**: downloads and checks all blocks and stores the current state. On Ethereum it is two programs: an execution client (for example Geth) and a consensus client (for example Prysm or Lighthouse).
- **Archive node**: a full node that also keeps all historical states. Block explorers need it. It is very big (several TB).
- **Light node**: downloads only block headers and checks data with Merkle proofs. Good for phones and wallets.
- **RPC node**: any node that offers a JSON-RPC API (`eth_call`, `eth_sendRawTransaction`, etc.). Most DApps use providers like Infura or Alchemy because running your own node is hard, but then you have to trust the provider.

### Example: sending tokens in a DApp

1. The user clicks "Connect wallet". The frontend calls `eth_requestAccounts`, and the wallet asks the user and returns the address.
2. The frontend reads the token balance through the RPC node (`eth_call` to `balanceOf`). This is free.
3. The user clicks "Send". The frontend calls `eth_sendTransaction` with the encoded `transfer` function.
4. The wallet gets the nonce, estimates the gas and shows a confirmation window. The user confirms and the wallet signs.
5. The wallet sends the signed transaction to the RPC node, which spreads it to other nodes.
6. A validator puts it into a block. Every node runs the contract code, the balances are updated and a `Transfer` event is emitted.
7. The frontend waits for the receipt, the backend indexer saves the event, and the UI shows the new balance.

---

## References

- Satoshi Nakamoto, *Bitcoin: A Peer-to-Peer Electronic Cash System* (2008)
- Andreas Antonopoulos, *Mastering Bitcoin*
- Gavin Wood, *Ethereum Yellow Paper*
- ethereum.org documentation
- EIP-1193: Ethereum Provider JavaScript API
