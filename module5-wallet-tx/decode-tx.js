const { ethers } = require("ethers");

const provider = new ethers.JsonRpcProvider("https://ethereum-rpc.publicnode.com");
// backup node: public RPC servers sometimes return null for an older receipt
const backup = new ethers.JsonRpcProvider("https://eth.drpc.org");

async function getReceipt(hash) {
  const receipt = await provider.getTransactionReceipt(hash);
  if (receipt) return receipt;
  return backup.getTransactionReceipt(hash);
}

const myTx = "0x63063cb8043665541b22bfc484916e3f1c97819e9bdbd9f9a269f8807ba92579";
const usdcTx = "0x32d50d83cb750d36145c91ad2954e8b1120f0e027942585faccb707cde80a8d3";

async function main() {
  const tx = await provider.getTransaction(myTx);

  console.log("Transaction fields ");
  console.log("Block:     ", tx.blockNumber);
  console.log("From:      ", tx.from);
  console.log("To:        ", tx.to);
  console.log("Nonce:     ", tx.nonce);
  console.log("Value:     ", ethers.formatEther(tx.value), "ETH");
  console.log("Gas limit: ", tx.gasLimit.toString());
  console.log("Max fee per gas: ", ethers.formatUnits(tx.maxFeePerGas, "gwei"), "gwei");
  console.log("Max priority fee:", ethers.formatUnits(tx.maxPriorityFeePerGas, "gwei"), "gwei");
  console.log("Data:      ", tx.data);

  const receipt = await getReceipt(myTx);
  const block = await provider.getBlock(tx.blockNumber);

  const gasUsed = receipt.gasUsed;
  const baseFee = block.baseFeePerGas;
  const gasPrice = receipt.gasPrice;
  const tip = gasPrice - baseFee;

  console.log("\n Gas calculation");
  console.log("Gas used:  ", gasUsed.toString(), "of", tx.gasLimit.toString());
  console.log("Base fee:  ", ethers.formatUnits(baseFee, "gwei"), "gwei");
  console.log("Tip:       ", ethers.formatUnits(tip, "gwei"), "gwei");
  console.log("Gas price: ", ethers.formatUnits(gasPrice, "gwei"), "gwei");
  console.log("Fee          = gasUsed x gasPrice =", ethers.formatEther(gasUsed * gasPrice), "ETH");
  console.log("Burnt        = gasUsed x baseFee  =", ethers.formatEther(gasUsed * baseFee), "ETH");
  console.log("To validator = gasUsed x tip      =", ethers.formatEther(gasUsed * tip), "ETH");
  

  const usdc = await provider.getTransaction(usdcTx);
  const data = usdc.data;

  console.log("\nInput data of a USDC transfer");
  console.log("To (contract):", usdc.to);
  console.log("Data:", data);

  const selector = data.slice(0, 10);
  const arg1 = data.slice(10, 74);
  const arg2 = data.slice(74, 138);

  console.log("Selector:", selector);
  console.log("keccak256('transfer(address,uint256)') =", ethers.id("transfer(address,uint256)").slice(0, 10));
  console.log("Arg 1:", arg1);
  console.log("Arg 2:", arg2);

  const recipient = ethers.getAddress("0x" + arg1.slice(24));
  const amount = BigInt("0x" + arg2);
  console.log("Recipient:", recipient);
  console.log("Amount:   ", amount.toString(), "=", ethers.formatUnits(amount, 6), "USDC");
}

main();