function collisionChance(n, N) {
  return -Math.expm1(-(n * n) / (2 * N));
}

function exactBirthday(people, days) {
  let noMatch = 1;
  for (let i = 0; i < people; i++) {
    noMatch = noMatch * (days - i) / days;
  }
  return 1 - noMatch;
}

console.log("23 people, 365 days:");
console.log("  exact:  ", (exactBirthday(23, 365) * 100).toFixed(2) + "%");
console.log("  formula:", (collisionChance(23, 365) * 100).toFixed(2) + "%");

const N = 2 ** 256;
console.log("\nSHA-256: N =", N.toExponential(3), "possible hashes");

const tests = [2 ** 64, 2 ** 100, 2 ** 128];
for (const n of tests) {
  console.log("n =", n.toExponential(2), "-> P =", collisionChance(n, N).toExponential(3));
}

const speed = 1e21;
const secondsInYear = 365 * 24 * 60 * 60;
const hashesPerYear = speed * secondsInYear;

console.log("\nAttacker speed: 1e21 hashes/sec");
for (const years of [1, 100, 1e9]) {
  const n = hashesPerYear * years;
  console.log(`after ${years} years -> P = ${collisionChance(n, N).toExponential(3)}`);
}

const n50 = 1.1774 * 2 ** 128;
console.log("Years for 50% chance:", (n50 / hashesPerYear).toExponential(2));
console.log("Age of the universe:  1.38e+10");