import { day4input } from "./day4input";

const smallRawInput = `rgbrgbrgbr
?rv
o??v???y
??bg?v??
??b?????
???`;

const parse = (rawInput: string) =>
  rawInput.split("\n").map((line) => line.split(""));

const calcInstructions = (barcode: string[]): number => {
  if (barcode.every((char) => char === "?")) {
    return 1;
  }
  const n = barcode.length;
  let currentInstructionsNumber = 1;
  while (currentInstructionsNumber <= barcode.length) {
    // const shift = currentInstructionsNumber - 1;
    let allWrong = false;
    for (let k = 0; k < currentInstructionsNumber; k++) {
      let currentCharacter = barcode[k];
      let wrong = false;

      for (let i = k; i < n; i += currentInstructionsNumber) {
        if (currentCharacter === "?") {
          currentCharacter = barcode[i];
        }
        if (barcode[i] === "?") {
          continue;
        }
        if (currentCharacter !== barcode[i]) {
          wrong = true;
          break;
        }
      }
      if (wrong) {
        allWrong = true;
        break;
      }
    }
    if (!allWrong) {
      return currentInstructionsNumber;
    }
    currentInstructionsNumber++;
  }
  return 0;
};

const day4p1 = (rawInput: string) => {
  const input = parse(rawInput);
  return input.reduce((acc, barcode) => acc + calcInstructions(barcode), 0);
};
console.log(day4p1(smallRawInput));
console.log(day4p1(day4input));

const smallRawInputP2 = `rro??
?g
?g???
??r?????
??g?
??
yy?v?o
???v
b?g??
?y??v?or
????r?o
??
?????
?r??v?r`;

const parseP2 = (rawInput: string) => rawInput.split("\n").join("").split("");

const day4p2 = (rawInput: string) => {
  const input = parseP2(rawInput);
  return calcInstructions(input);
};

console.log(day4p2(smallRawInputP2));
console.log(day4p2(day4input));
