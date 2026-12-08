import { day8input } from "./day8input";

const smallRawInput = `Seed: abcde
Password start: 60
Password length: 8`;

const parse = (
  rawInput: string,
): { seed: string; passwordStart: number; passwordLength: number } => {
  const rows = rawInput.split("\n");
  const seed = rows[0].slice("Seed: ".length);
  const passwordStart = Number(rows[1].slice("Password start: ".length));
  const passwordLength = Number(rows[2].slice("Password length: ".length));
  return { seed, passwordStart, passwordLength };
};

const day8p1 = (rawInput: string) => {
  const { seed, passwordLength, passwordStart } = parse(rawInput);
  let curStr = seed;
  let n = 1;
  while (curStr.length < passwordStart + passwordLength) {
    const subStr = curStr.slice(n - 1, 2 * n - 1);
    curStr += Array.from(subStr).reverse().join("");
    n++;
  }
  return curStr.slice(passwordStart - 1, passwordStart - 1 + passwordLength);
};

// console.log(day8p1(smallRawInput));
// console.log(day8p1(day8input));

const day8p2 = (rawInput: string) => {
  const {
    seed,
    passwordLength,
    passwordStart: passwordStartRaw,
  } = parse(rawInput);
  const passwordStart = passwordStartRaw + 100000000000000;
  let curStr = seed;
  let n = 1;
  while (curStr.length < passwordStart + passwordLength && n < 1000) {
    const subStr = curStr.slice(n - 1, 2 * n - 1);
    curStr += Array.from(subStr).reverse().join("");
    n++;
  }
  console.log("curStr.length", curStr.length);
  // Check the most common distances between 'aaccdeb'
  return curStr.slice(passwordStart - 1, passwordStart - 1 + passwordLength);
};

console.log(day8p2(smallRawInput));
console.log(day8p2(day8input));
