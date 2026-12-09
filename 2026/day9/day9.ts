import { day9input } from "./day9input";
import { Coord, coordKey, fromCoordKey } from "../../utils/Coord";

const smallRawInput = `..........
.|.F..|...
..|....-..
...L.F-..J
L...#...-.
.....-...|
..7#L..|..
|.........
..||..-.-.
..........`;

type Trace = "-" | "|" | "F" | "L" | "J" | "7";
type Tile = "." | "#" | Trace;
const TRACES: Trace[] = ["-", "|", "L", "J", "7", "F"] as const;

const parse = (rawInput: string): Tile[][] =>
  rawInput.split("\n").map((line) => line.split("") as Tile[]);

function printPrice(tilesMap: Tile[][]) {
  const n = tilesMap.length;
  const m = tilesMap[0].length;
  const tracePrices: Record<Tile, number> = {
    "|": 2,
    "-": 3,
    F: 5,
    "7": 7,
    L: 11,
    J: 13,
    "#": 0,
    ".": 0,
  };
  let total = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < m; j++) {
      const positionCost = 1 + i + j * 1000;
      total += positionCost * (tracePrices[tilesMap[i][j]] ?? 0);
    }
  }
  return total;
}

const deduceTilesMap = (tilesMap: Tile[][]) => {
  const n = tilesMap.length;
  const m = tilesMap[0].length;
  tilesMap[0][0] = "F";
  tilesMap[0][m - 1] = "7";
  tilesMap[n - 1][0] = "L";
  tilesMap[n - 1][m - 1] = "J";
  const unknownTileCoords = new Set(
    tilesMap
      .map((row, i) =>
        row
          .map((tile, j) => [tile, j] as [Tile, number])
          .filter(([tile]) => tile === ".")
          .map(([, j]) => coordKey([i, j])),
      )
      .flat(),
  );
  let iters = 0;
  while (true) {
    iters++;
    let found = false;
    for (const curTileCk of unknownTileCoords) {
      const [i, j] = fromCoordKey(curTileCk);

      // const possibleNeighbours: Coord[] = [];
      // if (j < m - 1) {
      //   if
      // }
      const allNeighbours: Coord[] = [
        [i, j + 1],
        [i, j - 1],
        [i + 1, j],
        [i - 1, j],
      ];
      const obstructedNeighbours = allNeighbours.filter(([ni, nj]) => {
        if (ni < 0 || nj < 0 || ni >= n || nj >= m) {
          return true;
        }
        if (tilesMap[ni][nj] === "#") {
          return true;
        }
        if (
          ni == i - 1 &&
          nj === j &&
          ["-", "L", "J"].includes(tilesMap[ni][nj])
        ) {
          return true;
        }
        if (
          ni == i + 1 &&
          nj === j &&
          ["-", "7", "F"].includes(tilesMap[ni][nj])
        ) {
          return true;
        }

        if (
          ni == i &&
          nj === j - 1 &&
          ["|", "7", "J"].includes(tilesMap[ni][nj])
        ) {
          return true;
        }
        if (
          ni == i &&
          nj === j + 1 &&
          ["|", "F", "L"].includes(tilesMap[ni][nj])
        ) {
          return true;
        }

        return false;
      });
      if (obstructedNeighbours.length === 2) {
        found = true;
        unknownTileCoords.delete(curTileCk);
        const [[ni1, nj1], [ni2, nj2]] = obstructedNeighbours;
        const tile = TRACES.find((potentialTile) => {
          switch (potentialTile) {
            case "-": {
              return (
                nj1 === j &&
                nj2 === j &&
                ((ni1 === i + 1 && ni2 === i - 1) ||
                  (ni1 === i - 1 && ni2 === i + 1))
              );
            }
            case "|": {
              return (
                ni1 === i &&
                ni2 === i &&
                ((nj1 === j + 1 && nj2 === j - 1) ||
                  (nj1 === j - 1 && nj2 === j + 1))
              );
            }
            case "F": {
              const isF = ([i1, j1]: Coord, [i2, j2]: Coord) => {
                return i1 === i && j1 === j - 1 && i2 === i - 1 && j2 === j;
              };
              return isF([ni1, nj1], [ni2, nj2]) || isF([ni2, nj2], [ni1, nj1]);
            }
            case "7": {
              const is7 = ([i1, j1]: Coord, [i2, j2]: Coord) => {
                return i1 === i && j1 === j + 1 && i2 === i - 1 && j2 === j;
              };
              return is7([ni1, nj1], [ni2, nj2]) || is7([ni2, nj2], [ni1, nj1]);
            }
            case "L": {
              const isL = ([i1, j1]: Coord, [i2, j2]: Coord) => {
                return i1 === i && j1 === j - 1 && i2 === i + 1 && j2 === j;
              };
              return isL([ni1, nj1], [ni2, nj2]) || isL([ni2, nj2], [ni1, nj1]);
            }
            case "J": {
              const isJ = ([i1, j1]: Coord, [i2, j2]: Coord) => {
                return i1 === i && j1 === j + 1 && i2 === i + 1 && j2 === j;
              };
              return isJ([ni1, nj1], [ni2, nj2]) || isJ([ni2, nj2], [ni1, nj1]);
            }
            default: {
              return false;
            }
          }
        });
        if (!tile) {
          throw Error("could not find tile");
        }
        tilesMap[i][j] = tile;
        continue;
      }

      const tracesNeighbours = allNeighbours
        .filter(([ni, nj]) => {
          if (ni < 0 || nj < 0 || ni >= n || nj >= m) {
            return false;
          }
          // @ts-ignore
          return TRACES.includes(tilesMap[ni][nj]);
        })
        .filter(([ni, nj]) => {
          if (
            ni === i &&
            nj === j - 1 &&
            ["-", "L", "F"].includes(tilesMap[ni][nj])
          ) {
            return true;
          }
          if (
            ni === i &&
            nj === j + 1 &&
            ["-", "7", "J"].includes(tilesMap[ni][nj])
          ) {
            return true;
          }
          if (
            ni === i - 1 &&
            nj === j &&
            ["|", "7", "F"].includes(tilesMap[ni][nj])
          ) {
            return true;
          }
          if (
            ni === i + 1 &&
            nj === j &&
            ["|", "L", "J"].includes(tilesMap[ni][nj])
          ) {
            return true;
          }
        });
      if (tracesNeighbours.length === 2) {
        found = true;
        unknownTileCoords.delete(curTileCk);
        const [n1, n2] = tracesNeighbours;
        const tile = TRACES.find((potentialTile) => {
          switch (potentialTile) {
            case "-": {
              const isDash = ([i1, j1]: Coord, [i2, j2]: Coord) => {
                if (i1 !== i || i2 !== i || j1 !== j - 1 || j2 !== j + 1) {
                  return false;
                }
                if (!["-", "L", "F"].includes(tilesMap[i1][j1])) {
                  return false;
                }
                if (!["-", "7", "J"].includes(tilesMap[i2][j2])) {
                  return false;
                }
                return true;
              };
              return isDash(n1, n2) || isDash(n2, n1);
            }
            case "|": {
              const isPipe = ([i1, j1]: Coord, [i2, j2]: Coord) => {
                if (i1 !== i - 1 || i2 !== i + 1 || j1 !== j || j2 !== j) {
                  return false;
                }
                if (!["|", "F", "7"].includes(tilesMap[i1][j1])) {
                  return false;
                }
                if (!["|", "L", "J"].includes(tilesMap[i2][j2])) {
                  return false;
                }
                return true;
              };
              return isPipe(n1, n2) || isPipe(n2, n1);
            }
            case "7": {
              const is7 = ([i1, j1]: Coord, [i2, j2]: Coord) => {
                if (i1 !== i || j1 !== j - 1 || i2 !== i + 1 || j2 !== j) {
                  return false;
                }
                if (!["-", "F", "L"].includes(tilesMap[i1][j1])) {
                  return false;
                }
                if (!["|", "L", "J"].includes(tilesMap[i2][j2])) {
                  return false;
                }
                return true;
              };
              return is7(n1, n2) || is7(n2, n1);
            }
            case "L": {
              const isL = ([i1, j1]: Coord, [i2, j2]: Coord) => {
                if (i1 !== i || j1 !== j + 1 || i2 !== i - 1 || j2 !== j) {
                  return false;
                }
                if (!["-", "7", "J"].includes(tilesMap[i1][j1])) {
                  return false;
                }
                if (!["|", "7", "F"].includes(tilesMap[i2][j2])) {
                  return false;
                }
                return true;
              };
              return isL(n1, n2) || isL(n2, n1);
            }
            case "F": {
              const isF = ([i1, j1]: Coord, [i2, j2]: Coord) => {
                if (i1 !== i || j1 !== j + 1 || i2 !== i + 1 || j2 !== j) {
                  return false;
                }
                if (!["-", "7", "J"].includes(tilesMap[i1][j1])) {
                  return false;
                }
                if (!["|", "L", "J"].includes(tilesMap[i2][j2])) {
                  return false;
                }
                return true;
              };
              return isF(n1, n2) || isF(n2, n1);
            }
            case "J": {
              const isJ = ([i1, j1]: Coord, [i2, j2]: Coord) => {
                if (i1 !== i || j1 !== j - 1 || i2 !== i - 1 || j2 !== j) {
                  return false;
                }
                if (!["-", "F", "L"].includes(tilesMap[i1][j1])) {
                  return false;
                }
                if (!["|", "7", "F"].includes(tilesMap[i2][j2])) {
                  return false;
                }
                return true;
              };
              return isJ(n1, n2) || isJ(n2, n1);
            }
            default:
              return false;
          }
        });
        if (!tile) {
          throw Error("no tile");
        }
        tilesMap[i][j] = tile;
      }
    }
    if (!found) {
      break;
    }
  }
};

const day9p1 = (rawInput: string) => {
  const printify = (tilesMap: Tile[][]): string =>
    tilesMap.map((row) => row.join("")).join("\n");

  const tilesMap = parse(rawInput);
  deduceTilesMap(tilesMap);
  // console.log("iterations", iters);
  // console.log(printify(tilesMap));

  return printPrice(tilesMap);
};

console.log(day9p1(smallRawInput));
console.log(day9p1(day9input));
