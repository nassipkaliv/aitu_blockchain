const crypto = require('crypto');

function toBits(buf) {
  let bits = "";
  for (const byte of buf) {
    bits += byte.toString(2).padStart(8, '0');
  }
  return bits;
}

const original = Buffer.from("AITU Blockchain 2026");
const modified = Buffer.from(original);

modified[19] = modified[19] ^ 1;

console.log("Original: ", original.toString());
console.log("Modified: ", modified.toString());

console.log("Last byte before:", toBits(original.subarray(19)));
console.log("Last byte after:", toBits(modified.subarray(19)));

function sha256(data) {
  return crypto.createHash('sha256').update(data).digest();
}

const h1 = sha256(original);
const h2 = sha256(modified);

console.log("\nOriginal SHA-256 Hash: ", h1.toString('hex'));
console.log("Modified SHA-256 Hash: ", h2.toString('hex'));

const bits1 = toBits(h1);
const bits2 = toBits(h2);

let diff = 0;
for (let i = 0; i < bits1.length; i++) {
  if (bits1[i] !== bits2[i]) {
    diff++;
  }
}

const percent = (diff / 256) * 100;
console.log(`\nBits changed: ${diff} out of 256 (${percent.toFixed(1)}%)`);

function countDiff(bitsA, bitsB) {
  let count = 0;
  for (let i = 0; i < bitsA.length; i++) {
    if (bitsA[i] !== bitsB[i]) {
      count++;
    }
  }
  return count;
}

const totalBits = original.length * 8;
let sum = 0;

for (let i = 0; i < totalBits; i++) {
  const test = Buffer.from(original);
  const byteIndex = Math.floor(i / 8);
  const bitIndex = i % 8;
  test[byteIndex] = test[byteIndex] ^ (1 << (7 - bitIndex));

  sum += countDiff(bits1, toBits(sha256(test)));
}

const average = sum / totalBits;
console.log(`\nFlipped each of ${totalBits} input bits one by one`);
console.log(`Average bits changed: ${average.toFixed(1)} of 256 (${(average / 256 * 100).toFixed(1)}%)`);