import { day10input } from "./day10input";
import { Coord, coordKey } from "../../utils/Coord";
import { getAllNeighbours } from "../../utils/allNeighbours";
import { fitsTheMatr } from "../../utils/fitsTheMatr";

const smallRawInput = `###################
#@#...#@....#@....#
#.#.#.#.###.#.#####
#...#.#.#.#.#.#...#
#.#####.#.#.#.#.#.#
#....S#...#S#...#S#
###################

#########################
#@..#.#@....#@..#.#@....#
#.###.#.#####.#.#.#####.#
#.....#.#...#.#.#.#.#...#
#####.#.#.###.###.#.#.###
#....S#....S#....S#....S#
#########################

#########################
#@..#...#@....#.#@......#
#.#.#.#.#.#####.#.#.#####
#.#...#.#.#.....#.#.....#
#.#######.#.###.#.#####.#
#...#...#.#...#.#.#...#.#
#.#.#.###.###.#.#.###.#.#
#.#....S#.....#S#...#..S#
#########################`;

type PosVal = "." | "#" | "@" | "S";
type Region = PosVal[][];

const parse = (rawInput: string): Region[] =>
  rawInput
    .split("\n\n")
    .map((regionRaw) =>
      regionRaw.split("\n").map((row) => row.split("") as PosVal[]),
    );

const findRobots = (region: Region): Coord[] => {
  const robots: Coord[] = [];
  for (let i = 0; i < region.length; i++) {
    for (let j = 0; j < region[i].length; j++) {
      if (region[i][j] === "@") {
        robots.push([i, j]);
      }
    }
  }
  return robots;
};

const day10p1 = (rawInput: string) => {
  const regions = parse(rawInput);

  const moveRobot = (region: Region, robotStart: Coord): [number, Coord] => {
    region = [...region.map((row) => [...row])];
    // const [ri, rj] = robotStart;
    // region[ri][rj]
    let minPath = Infinity;
    let shelter: Coord = [0, 0];
    const queue: { curCoord: Coord; curPath: Coord[]; visited: Set<string> }[] =
      [
        {
          curCoord: robotStart,
          curPath: [],
          visited: new Set(),
        },
      ];
    while (queue.length > 0) {
      const { curPath, curCoord, visited } = queue.shift()!;
      const ck = coordKey(curCoord);
      if (visited.has(ck)) {
        continue;
      }
      const newVisited = new Set(visited);
      newVisited.add(ck);
      const newPath = [...curPath, curCoord];
      const [i, j] = curCoord;
      if (region[i][j] === "S") {
        if (newPath.length - 1 < minPath) {
          minPath = newPath.length - 1;
          shelter = [i, j];
        }
        continue;
      }
      const allNeighbours = getAllNeighbours([i, j]);
      const neighbours = allNeighbours
        .filter((coord) => fitsTheMatr(coord, region))
        .filter((coord) => !newVisited.has(coordKey(coord)))
        .filter(([ni, nj]) => region[ni][nj] === "." || region[ni][nj] === "S");
      for (const neighbour of neighbours) {
        queue.push({
          curPath: newPath,
          curCoord: neighbour,
          visited: newVisited,
        });
      }
    }
    return [minPath, shelter];
  };

  let total = 1;
  for (const region of regions) {
    let sum = 0;
    const robots = findRobots(region);
    for (const robot of robots) {
      const [minPath, shelter] = moveRobot(region, robot);
      const [ri, rj] = robot;
      const [si, sj] = shelter;
      region[ri][rj] = ".";
      region[si][sj] = "#";
      sum += minPath;
    }
    total *= sum;
  }
  return total;
};

console.log(day10p1(smallRawInput));
console.log(day10p1(day10input));

const day10p2 = (rawInput: string) => {
  const regions = parse(rawInput);
  let total = 1;

  const moveRobots = (region: Region): [number, string] => {
    const robots = findRobots(region);
    for (const [ri, rj] of robots) {
      region[ri][rj] = ".";
    }
    let min = Infinity;
    let minInstructions = "";
    const visited: Set<string> = new Set();
    const queue: {
      curCoords: Coord[];
      curCount: number;
      curInstructions: string[];
    }[] = [{ curCoords: robots, curCount: 0, curInstructions: [] }];
    while (queue.length > 0) {
      const { curCount, curCoords, curInstructions } = queue.shift()!;
      const ck = curCoords.map(coordKey).join("-");
      if (visited.has(ck)) {
        continue;
      }
      visited.add(ck);
      if (curCoords.every(([ri, rj]) => region[ri][rj] === "S")) {
        // min = Math.min(min, curCount);
        if (curCount < min) {
          min = curCount;
          minInstructions = curInstructions.join("");
        }
        continue;
      }
      type MoveFn = (coord: Coord) => Coord;
      type Instruction = [string, MoveFn];
      const instructions: Instruction[] = [
        ["L", ([ri, rj]: Coord) => [ri, rj - 1]],
        ["R", ([ri, rj]: Coord) => [ri, rj + 1]],
        ["U", ([ri, rj]: Coord) => [ri - 1, rj]],
        ["D", ([ri, rj]: Coord) => [ri + 1, rj]],
      ];
      const isPossibleMoveFor = ([ri, rj]: Coord, move: MoveFn) => {
        const [mi, mj] = move([ri, rj]);
        if (!fitsTheMatr([mi, mj], region)) {
          return false;
        }
        // if (ck.includes(coordKey([mi, mj]))) {
        //   return false;
        // }
        return region[mi][mj] === "." || region[mi][mj] === "S";
      };
      const possibleInstructions = instructions.filter(([, move]) =>
        curCoords.some((robot) => isPossibleMoveFor(robot, move)),
      );

      for (const [name, move] of possibleInstructions) {
        const newCoords = curCoords.map((robot) =>
          isPossibleMoveFor(robot, move) ? move(robot) : robot,
        );
        queue.push({
          curCoords: newCoords,
          curCount: curCount + 1,
          curInstructions: [...curInstructions, name],
        });
      }
    }
    return [min, minInstructions];
  };

  for (const region of regions) {
    const [sum, minInstructions] = moveRobots(region);
    console.log("sum", sum);
    console.log("minInstructions", minInstructions);
    // "RRRLDLLDDDDRRDDRRRRUULLLUURRRRDDDD";
    // "DDDDRDDRRRRUULLUUUUUURRDDRRRRDDDD";
    total *= sum;
  }
  return total;
};

console.log(day10p2(smallRawInput));
console.log(day10p2(day10input));
