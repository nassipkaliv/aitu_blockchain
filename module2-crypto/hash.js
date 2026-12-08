const crypto = require('crypto');

function sha256(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

const text = process.argv[2] || 'AITU Blockchain 2026';
console.log("Text: ", text);
console.log("SHA-256 Hash: ", sha256(text));

const fs = require('fs');

const fileData = fs.readFileSync("input.txt");
console.log("File size: ", fileData.length, "bytes");
console.log("File SHA-256 Hash: ", sha256(fileData));