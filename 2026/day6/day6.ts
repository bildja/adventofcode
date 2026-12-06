import { day6input } from "./day6input";
import { cEq, Coord } from "../../utils/Coord";

const smallRawInput = `7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3`;

const parse = (rawInput: string) => {
  const parsed = rawInput.split("\n").map((line) => {
    const [from, toRaw] = line.split("-");
    return { from, to: toRaw.split(",") };
  });
  const connections: Record<string, Set<string>> = {};
  for (const { from, to } of parsed) {
    if (!connections[from]) {
      connections[from] = new Set();
    }
    for (const wire of to) {
      if (!connections[wire]) {
        connections[wire] = new Set();
      }
      connections[from].add(wire);
      connections[wire].add(from);
    }
  }
  return connections;
};

const day6p1 = (rawInput: string) => {
  const connections = parse(rawInput);
  while (Object.keys(connections).length > 1) {
    const max = Math.max(
      ...Object.values(connections).map((wires) => wires.size),
    );
    const curSizes = Object.fromEntries(
      Object.entries(connections).map(([wire, wires]) => [wire, wires.size]),
    );
    for (const [from, to] of Object.entries(connections)) {
      if (curSizes[from] < max) {
        delete connections[from];
        for (const wire of to) {
          connections[wire].delete(from);
        }
      }
    }
  }
  return Object.keys(connections)[0];
};

// console.log(day6p1(smallRawInput));
console.log(day6p1(day6input));

const day6p2 = (
  rawInput: string,
  firstCoords: Record<string, Coord>,
  targetWire: string,
) => {
  const connections = parse(rawInput);
  const corners = Object.entries(connections)
    .filter(([, to]) => to.size === 2)
    .map(([wire]) => wire);
  const topLeft = corners[0];
  const topRow: string[] = [topLeft];
  let curWire = Array.from(connections[topLeft])[1];
  const visited: Set<string> = new Set();
  visited.add(topLeft);
  while (connections[curWire].size !== 2) {
    visited.add(curWire);
    topRow.push(curWire);
    const nextWires = Array.from(connections[curWire]).filter(
      (wire) => !visited.has(wire) && connections[wire].size < 4,
    );
    if (nextWires.length > 1) {
      throw Error("error doing the top row");
    }
    curWire = nextWires[0];
  }
  topRow.push(curWire);
  const width = topRow.length;
  const height = Object.keys(connections).length / width;
  const grid: string[][] = new Array(height)
    .fill(undefined)
    .map(() => new Array(width).fill(""));
  for (let i = 0; i < width; i++) {
    grid[0][i] = topRow[i];
  }
  let prevTopLeft = topLeft;
  for (let i = 1; i < height; i++) {
    const possibleLefts = Array.from(connections[prevTopLeft]).filter(
      (to) => !visited.has(to),
    );
    if (possibleLefts.length !== 1) {
      throw Error("bad possible left");
    }
    const left = possibleLefts[0];
    let curWire = left;
    for (let j = 0; j < width; j++) {
      grid[i][j] = curWire;
      visited.add(curWire);
      if (j === width - 1) {
        continue;
      }
      const allNextWires = Array.from(connections[curWire]).filter(
        (wire) => !visited.has(wire),
      );
      const nextWires = allNextWires.filter((wire) =>
        connections[wire].has(grid[i - 1][j + 1]),
      );
      if (nextWires.length > 1) {
        throw Error("error finding the next wire");
      }
      curWire = nextWires[0];
    }
    prevTopLeft = left;
  }
  const findWire = (wire: string): Coord => {
    for (let i = 0; i < height; i++) {
      for (let j = 0; j < width; j++) {
        if (grid[i][j] === wire) {
          return [i, j];
        }
      }
    }
    throw Error("could not find wire");
  };
  const rotateGrid = () => {
    const n = height;
    if (width !== height) {
      throw Error("those supposed to be squared");
    }

    for (let i = 0; i < n / 2; i++) {
      for (let j = i; j < n - i - 1; j++) {
        const a = grid[i][j];
        grid[i][j] = grid[j][n - i - 1];
        grid[j][n - i - 1] = grid[n - i - 1][n - j - 1];
        grid[n - i - 1][n - j - 1] = grid[n - j - 1][i];
        grid[n - j - 1][i] = a;
      }
    }
  };
  const getShift = (): Coord => {
    const [firstX, firstY] = findWire("1");
    const [firstWorldX, firstWorldY] = firstCoords["1"];
    return [firstWorldX - firstX, firstWorldY - firstY];
  };
  const applyShift = ([x, y]: Coord): Coord => {
    const [shiftX, shiftY] = getShift();
    return [x + shiftX, y + shiftY];
  };
  const isRotatedCorrectly = () => {
    const second = findWire("2");
    const third = findWire("3");
    const secondExpected = firstCoords["2"];
    const thirdExpected = firstCoords["3"];
    return (
      cEq(applyShift(second), secondExpected) &&
      cEq(applyShift(third), thirdExpected)
    );
  };

  let rotations = 0;
  while (!isRotatedCorrectly()) {
    rotateGrid();
    rotations++;
    if (rotations > 3) {
      throw Error("something is up with the rotations");
    }
  }

  const targetCoord = findWire(targetWire);

  return applyShift(targetCoord);
};

// console.log(
//   day6p2(smallRawInput, { 1: [11, 20], 2: [10, 22], 3: [12, 20] }, "7"),
// );
console.log(
  day6p2(day6input, { 1: [47, 30], 2: [29, 59], 3: [56, 35] }, "2026"),
);
