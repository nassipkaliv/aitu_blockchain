# Module 3 - Developer Environment Setup

## 1. Installed tools

| Tool | Version | How I checked |
|---|---|---|
| Node.js | v24.16.0 (LTS "Krypton") | `node -v`, `node -p "process.release.lts"` |
| npm | 11.13.0 | `npm -v` |
| Code editor | Visual Studio Code | Code → About Visual Studio Code |
| OS | macOS | - |

```
$ node -v
v24.16.0
$ npm -v
11.13.0
$ node -p "process.release.lts"
Krypton
```

The last command shows that this Node.js version is an LTS (Long Term Support) release. Krypton is the codename of the Node 24 LTS line. For a version that is not LTS, the command prints `undefined`. LTS versions get security updates for a long time, so they are recommended for development.

npm (Node Package Manager) is installed together with Node.js. It downloads libraries from the npm registry and keeps track of them in `package.json`.

![Versions](screenshots/1-versions.png)

## 2. Creating the project

```
mkdir blockchain-dev-env
cd blockchain-dev-env
npm init -y
npm install web3 ethers crypto-js
```

- `mkdir blockchain-dev-env` creates the project folder.
- `npm init -y` creates `package.json` with default values. The `-y` flag answers "yes" to all of npm's questions.
- `npm install web3 ethers crypto-js` downloads the three libraries into the `node_modules` folder and adds them to `package.json`.

![npm install](screenshots/2-npm-install.png)

After installing, npm reported **21 high severity vulnerabilities**. I checked them with `npm audit`. They are not in the three libraries themselves, but in packages those libraries use internally:
- `ws` (a WebSocket library used by ethers): memory exhaustion DoS
- `zod` (a data validation library used by web3): memory exhaustion on very large inputs

npm suggests `npm audit fix --force`, but that would downgrade to old versions (ethers 5 and web3 4.0.3), which have a different API and would break code. Both problems only matter for a server that receives untrusted data from the internet. For a local learning environment it is safe to keep the current versions. In a real project I would wait for updated versions of ethers and web3.

## 3. package.json

```json
{
  "name": "blockchain-dev-env",
  "version": "1.0.0",
  "description": "",
  "main": "index.js",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "type": "commonjs",
  "dependencies": {
    "crypto-js": "^4.2.0",
    "ethers": "^6.17.0",
    "web3": "^4.16.0"
  }
}
```

- `dependencies` lists the installed libraries and their versions. The `^` symbol means npm may install newer minor versions (for example 4.2 → 4.3), but not a new major version (4 → 5), because a major version can break compatibility.
- `"type": "commonjs"` means the project uses the `require()` syntax to import modules.
- After installing, two more things appeared:
  - `node_modules/`, the actual code of the libraries and their dependencies
  - `package-lock.json`, the exact versions of everything installed, so the same versions are installed on another computer

![package.json](screenshots/3-package-json.png)

## 4. What each package does

**web3 (web3.js)** is the original JavaScript library for working with Ethereum. It connects to an Ethereum node through JSON-RPC (HTTP or WebSocket) and lets you:
- read data from the blockchain (balances, blocks, transactions)
- send transactions
- call smart contract functions using the contract's ABI
- use helper functions like `toWei`, `fromWei` and `sha3` (Keccak-256)

**ethers (ethers.js)** is a newer and smaller alternative to web3.js, and many projects use it today. It has a similar purpose but is split into clear parts:
- `Provider`: a connection to a node, for reading data
- `Wallet` / `Signer`: holds a private key and signs transactions
- `Contract`: calls smart contract functions as normal JS functions
- utilities: `parseEther`, `formatEther`, `keccak256`, ABI encoding

**crypto-js** is a library of cryptographic functions written in pure JavaScript:
- hash functions: SHA-256, SHA-512, MD5, SHA-3
- symmetric encryption: AES
- HMAC

Unlike the built-in `crypto` module of Node.js, it also works in the browser, so it can be used in frontend code.

## 5. Testing the installation

To check that all three libraries work, I wrote a small script, `test.js`:

```js
const CryptoJS = require("crypto-js");
const { ethers } = require("ethers");
const { Web3 } = require("web3");

const text = "AITU Blockchain 2026";

// crypto-js: the same SHA-256 as in module 2
console.log("crypto-js SHA-256:", CryptoJS.SHA256(text).toString());

// ethers and web3: Keccak-256, the hash function used by Ethereum
console.log("ethers keccak256: ", ethers.keccak256(ethers.toUtf8Bytes(text)));
const web3 = new Web3();
console.log("web3 sha3:        ", web3.utils.sha3(text));

// 1 ETH in wei (smallest unit, 1 ETH = 10^18 wei)
console.log("1 ETH in wei:", ethers.parseEther("1").toString());
```

Output:

```
$ node test.js
crypto-js SHA-256: 6c6d7f76775deb72e69badaac440c52842c346300bc956144fdfbed3f5e7d094
ethers keccak256:  0x91c570a548b0330602ebd16a704af98a9603f630517287415ed4f56f2f136851
web3 sha3:         0x91c570a548b0330602ebd16a704af98a9603f630517287415ed4f56f2f136851
1 ETH in wei: 1000000000000000000
```

![test.js output](screenshots/4-test-js.png)

What this shows:
- **crypto-js** gives the same SHA-256 hash as Node.js `crypto` and `sha256sum` in Module 2.
- **ethers** and **web3** give the same Keccak-256 hash. It is different from SHA-256 because it is a different hash function: Ethereum uses Keccak-256 for addresses, transaction hashes and function selectors.
- **1 ETH = 10^18 wei.** Ethereum stores all amounts as whole numbers in wei, so the libraries have to convert between ETH and wei.

All three libraries are installed and work correctly, so the environment is ready for the next modules.
