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
