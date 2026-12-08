# Module 2 - Cryptography Fundamentals (Practice)

For all tests I used the same input text:

```
AITU Blockchain 2026
```

It is 20 bytes long, with no newline at the end. I also saved it in the file `input.txt`.

Code files:
- `hash.js`: computes SHA-256 with the Node.js `crypto` module
- `avalanche.js`: flips one bit of the input and compares the hashes
- `birthday.js`: calculates the collision probability with the birthday paradox formula

---

## Task 1: Computing SHA-256 with different tools

### Tool 1: Node.js (crypto module)

```js
const crypto = require('crypto');
const fs = require('fs');

function sha256(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

const text = process.argv[2] || 'AITU Blockchain 2026';
console.log("Text: ", text);
console.log("SHA-256 Hash: ", sha256(text));

const fileData = fs.readFileSync("input.txt");
console.log("File size: ", fileData.length, "bytes");
console.log("File SHA-256 Hash: ", sha256(fileData));
```

- `createHash('sha256')` creates a hash object that uses the SHA-256 algorithm.
- `update(data)` gives it the data. A string is converted to bytes in UTF-8.
- `digest('hex')` finishes the calculation and returns the result as 64 hex characters (32 bytes = 256 bits).
- `process.argv[2]` is the text written after the file name in the command. If nothing is written, the default text is used.

Output:

```
$ node hash.js
Text:  AITU Blockchain 2026
SHA-256 Hash:  6c6d7f76775deb72e69badaac440c52842c346300bc956144fdfbed3f5e7d094
File size:  20 bytes
File SHA-256 Hash:  6c6d7f76775deb72e69badaac440c52842c346300bc956144fdfbed3f5e7d094
```

To check that the code is correct, I also hashed `"abc"`. The SHA-256 standard (NIST FIPS 180-4) gives the official result for this input, `ba7816bf...15ad`, and my code returns the same value:

```
$ node hash.js "abc"
Text:  abc
SHA-256 Hash:  ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad
```

![Node.js hash](screenshots/1-node-hash.png)

### Tool 2: Terminal (sha256sum)

I used the macOS terminal. The `sha256sum` command works the same way as on Linux.

```
$ sha256sum input.txt
6c6d7f76775deb72e69badaac440c52842c346300bc956144fdfbed3f5e7d094  input.txt

$ printf 'AITU Blockchain 2026' | sha256sum
6c6d7f76775deb72e69badaac440c52842c346300bc956144fdfbed3f5e7d094  -

$ shasum -a 256 input.txt
6c6d7f76775deb72e69badaac440c52842c346300bc956144fdfbed3f5e7d094  input.txt
```

![sha256sum](screenshots/2-sha256sum.png)

### Tool 3: Online hashing tool

I used https://emn178.github.io/online-tools/sha256.html and typed the same text, `AITU Blockchain 2026`.

Result: `6c6d7f76775deb72e69badaac440c52842c346300bc956144fdfbed3f5e7d094`

![Online tool](screenshots/3-online-tool.png)

---

## Task 2: Comparison of the outputs

| Tool | SHA-256 of "AITU Blockchain 2026" |
|---|---|
| Node.js crypto | `6c6d7f76775deb72e69badaac440c52842c346300bc956144fdfbed3f5e7d094` |
| sha256sum | `6c6d7f76775deb72e69badaac440c52842c346300bc956144fdfbed3f5e7d094` |
| shasum -a 256 | `6c6d7f76775deb72e69badaac440c52842c346300bc956144fdfbed3f5e7d094` |
| Online tool | `6c6d7f76775deb72e69badaac440c52842c346300bc956144fdfbed3f5e7d094` |

All the results are exactly the same.

### Why they must be identical

1. **SHA-256 is a standard.** The algorithm is described exactly in NIST FIPS 180-4: how the message is padded, the initial values, the 64 constants, and the 64 rounds. Every program implements the same steps.
2. **It is deterministic.** There is no randomness and no secret key. The result depends only on the input bytes, so the same bytes always give the same hash on any computer, OS or programming language. If two tools gave different hashes for the same bytes, one of them would simply have a bug.
3. **Blockchain needs this.** Thousands of nodes run different software on different hardware, and they all have to calculate the same block hash and the same transaction IDs. If SHA-256 gave different results on different machines, the nodes could never agree on anything.

### When the results can be different

If the hashes don't match, the problem is the input, not the algorithm. I tested a common mistake: `echo` adds a newline character (`\n`) at the end of the text.

```
$ echo "AITU Blockchain 2026" | sha256sum
9a7bd05971245253474a915d3c74b66ef4ca11a1e30f1366b48210b284d9a6bf  -
```

The hash is completely different, because the input is now 21 bytes instead of 20. That's why I used `printf`, which doesn't add a newline. Other things that change the input are extra spaces, Windows line endings (`\r\n`), different text encodings (UTF-8 vs UTF-16) and even upper/lower case letters.

---

## Task 3: Collision resistance

### 3.1 Changing one bit of the input

The last character of the text is `6`, which is `00110110` in binary. If I flip the last bit, it becomes `00110111`, which is `7`. So "2026" becomes "2027", and only 1 bit out of 160 is different.

The main idea of the code:

```js
const original = Buffer.from("AITU Blockchain 2026");
const modified = Buffer.from(original);   // copy
modified[19] = modified[19] ^ 1;          // XOR with 1 flips the last bit
```

Then I hash both inputs, turn each hash into a string of 256 zeros and ones, and count the positions where they differ.

```
$ node avalanche.js
Original:  AITU Blockchain 2026
Modified:  AITU Blockchain 2027
Last byte before: 00110110
Last byte after: 00110111

Original SHA-256 Hash:  6c6d7f76775deb72e69badaac440c52842c346300bc956144fdfbed3f5e7d094
Modified SHA-256 Hash:  81c1fe8ca5e02469c5daab5650b5ac71a75ab8c54daafddd223bf3a8f2302fa1

Bits changed: 146 out of 256 (57.0%)

Flipped each of 160 input bits one by one
Average bits changed: 129.5 of 256 (50.6%)
```

![Avalanche effect](screenshots/4-avalanche.png)

**Results:**
- 1 changed bit in the input changed **146 of the 256 bits** of the hash (57%). The two hashes look completely unrelated.
- I also flipped every one of the 160 input bits one at a time. On average **129.5 bits (50.6%)** of the hash changed each time.

I also found another example by accident: when I first typed the text as `AiTU` instead of `AITU`, I got a completely different hash (`81517a61...cdd6`). In ASCII, upper and lower case letters differ by exactly one bit (`I` = `01001001`, `i` = `01101001`), so this was also a one-bit change.

This is called the **avalanche effect**. 50% is exactly what an ideal hash function should give, because each output bit changes with a probability of 1/2, just like a coin flip. It happens because SHA-256 mixes the data in 64 rounds (shifts, XOR, addition), so by the end every bit of the output depends on every bit of the input.

### 3.2 Why finding a collision is computationally infeasible

A collision means two different inputs with the same hash. Collisions must exist, because there are infinitely many inputs and only 2^256 outputs, but finding one is practically impossible:

1. **The output space is huge.** 2^256 ≈ 1.16 × 10^77 possible hashes. For comparison, there are about 10^80 atoms in the observable universe.
2. **There is no shortcut.** Because of the avalanche effect, you can't "get closer" to a hash by changing the input a little. Every new input gives a completely random-looking result, so the only way is to try inputs randomly (brute force). Researchers have only broken simplified versions of SHA-256 with fewer rounds, not the full 64-round version.
3. **The birthday paradox helps the attacker, but not enough.** To find any collision you don't need 2^256 tries, only about 2^128. That is still ≈ 3.4 × 10^38 hashes (calculated below).

### 3.3 Collision probability with the birthday paradox

The birthday paradox: in a group of only 23 people, there is a 50% chance that two of them share a birthday, even though there are 365 days. The reason is that we compare every pair, and the number of pairs grows like n².

**Formula.** If we compute n random hashes and there are N possible values:

```
P(no collision) = (1 - 1/N) · (1 - 2/N) · ... · (1 - (n-1)/N)
                ≈ e^(-1/N) · e^(-2/N) · ... · e^(-(n-1)/N)      (using 1 - x ≈ e^(-x))
                = e^(-n(n-1) / 2N)
                ≈ e^(-n² / 2N)

P(collision) ≈ 1 - e^(-n² / 2N)
```

For a 50% chance: n ≈ √(2 · ln2 · N) ≈ 1.177 · √N. For SHA-256, √N = 2^128.

In the code I had to be careful. For SHA-256 the value n²/2N is extremely small, and `1 - Math.exp(-x)` returned exactly 0, because JavaScript numbers only keep about 16 digits. I fixed this with `Math.expm1`, which calculates e^x - 1 accurately even for tiny x:

```js
function collisionChance(n, N) {
  return -Math.expm1(-(n * n) / (2 * N));   // = 1 - e^(-n²/2N)
}
```

```
$ node birthday.js
23 people, 365 days:
  exact:   50.73%
  formula: 51.55%

SHA-256: N = 1.158e+77 possible hashes
n = 1.84e+19 -> P = 1.469e-39
n = 1.27e+30 -> P = 6.939e-18
n = 3.40e+38 -> P = 3.935e-1

Attacker speed: 1e21 hashes/sec
after 1 years -> P = 4.294e-21
after 100 years -> P = 4.294e-17
after 1000000000 years -> P = 4.285e-3
Years for 50% chance: 1.27e+10
Age of the universe:  1.38e+10
```

![Birthday paradox](screenshots/5-birthday.png)

**Checking the formula on birthdays (N = 365, n = 23):** the exact value is 50.73% and the formula gives 51.55%, so the approximation works.

**Results for SHA-256:** the three values of n are 2^64, 2^100 and 2^128. Even after 2^100 hashes the chance is only about 7 × 10^-18. It reaches about 39% only at 2^128.

Suppose an attacker has a computer as fast as the whole Bitcoin network (about 10^21 hashes per second):
- after **1 year** the chance of finding a collision is about **4 × 10^-21**
- after **100 years** it is about **4 × 10^-17**
- after **1 billion years** it is still only **0.43%**
- reaching a **50%** chance would take **12.7 billion years**, which is almost the age of the universe

**Conclusion:** a SHA-256 collision exists in theory, but finding one is computationally infeasible. That's why blockchains can safely use SHA-256 hashes as unique IDs for transactions and blocks.

---

## How to run

```
cd module2-crypto
node hash.js
node hash.js "abc"
sha256sum input.txt
node avalanche.js
node birthday.js
```
