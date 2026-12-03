import { day3input } from "./day3input";

const smallRawInputs = [
  `#...#
.....
.....
.....
#...#`,
  `.#..#
.....
.....
.#..#
.....`,
  `.....
.....
.##..
.##..
.....`,
  `#.###
.##.#
##.##
.#.#.
.##.#`,
  // 2
  `#..#
.##.
.##.
#..#`,
  `#...#
.....
..#.#
.....
#.#.#`,
  `#...#..
.......
..#...#
.......
#...#..
.......
..#...#`,
  `.##..
.##.#
.....
#.##.
..##.`,
  // 5
  `#.#.#
.....
#.#.#
.....
#.#.#`,
  // 30
  `#####
#####
#####
#####
#####`,
];

const parse = (rawInput: string) =>
  rawInput.split("\n").map((line) => line.split(""));

const day3p1 = (rawInput: string) => {
  const input = parse(rawInput);
  const n = input.length;
  let squares = 0;
  for (let i = 0; i < n - 1; i++) {
    const m = input[i].length;
    for (let j = 0; j < m - 1; j++) {
      if (input[i][j] === ".") {
        continue;
      }
      const maxSide = Math.min(n - i, m - j);
      for (let side = 2; side <= maxSide; side++) {
        const shift = side - 1;
        const otherVertices = [
          input[i + shift][j + shift],
          input[i][j + shift],
          input[i + shift][j],
        ];
        if (otherVertices.every((val) => val === "#")) {
          squares++;
        }
      }
    }
  }
  return squares;
};

for (let i = 0; i < smallRawInputs.length; i++) {
  const smallRawInput = smallRawInputs[i];
  console.log(`small ${i}: `, day3p1(smallRawInput));
}
console.log(day3p1(day3input));

const smallRawInputsP2 = [
  `#...#
.....
.....
.....
#...#`,
  `.#...
....#
.....
#....
...#.`,
  `..#..
.....
#...#
.....
..#..`,
  `....#..
.......
#......
.......
......#
.......
..#....`,
  // 6
  `#..#..#
.......
.......
#..#..#
.......
.......
#..#..#`,
  `..#....
....#..
.#....#
...#...
#....#.
..#....
....#..`,
  // 5
  `#.###
.##.#
##.##
.#.#.
.##.#`,
  // 196
  `#######
#######
#######
#######
#######
#######
#######`,
];

const day3p2 = (rawInput: string) => {
  const input = parse(rawInput);
  const n = input.length;
  let squares = 0;
  for (let i = 0; i < n - 1; i++) {
    const m = input[i].length;
    for (let j = 0; j < m - 1; j++) {
      const maxAngle = Math.min(n - i - 1, m - j - 1);
      for (let angle = 0; angle < maxAngle; angle++) {
        const topLeft = input[i][j + angle];
        if (topLeft === ".") {
          continue;
        }
        const maxSide = Math.min(n - i, m - j);
        for (let side = 2; side <= maxSide; side++) {
          const shift = side - 1;
          if (angle > i + shift || angle > j + shift || angle >= shift) {
            continue;
          }

          const otherVertices = [
            input[i + angle][j + shift],
            input[i + shift][j + shift - angle],
            input[i + shift - angle][j],
          ];
          if (otherVertices.every((val) => val === "#")) {
            squares++;
          }
        }
      }
    }
  }
  return squares;
};

for (let i = 0; i < smallRawInputsP2.length; i++) {
  const smallRawInput = smallRawInputsP2[i];
  console.log(`small ${i}: `, day3p2(smallRawInput));
}
console.log(day3p2(day3input));
