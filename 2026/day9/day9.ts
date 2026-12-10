import { day9input } from "./day9input";
import { Coord, CoordKey, coordKey, fromCoordKey } from "../../utils/Coord";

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

const isTileTrace = (tile: Tile): tile is Trace => {
  // @ts-ignore
  return TRACES.includes(tile);
};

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

const printify = (tilesMap: Tile[][]): string =>
  tilesMap.map((row) => row.join("")).join("\n");

const day9p1 = (rawInput: string) => {
  const tilesMap = parse(rawInput);
  deduceTilesMap(tilesMap);
  // console.log("iterations", iters);
  // console.log(printify(tilesMap));

  return printPrice(tilesMap);
};

console.log(day9p1(smallRawInput));
console.log(day9p1(day9input));

const cloneTilesMap = (tilesMap: Tile[][]): Tile[][] =>
  tilesMap.map((row) => [...row]);

const updateTilesMap = (tilesMap: Tile[][], [i, j]: Coord, tile: Tile) => {
  return tilesMap.map((row, ii) =>
    ii !== i ? row : row.map((val, jj) => (jj === j ? tile : val)),
  );
};

const getNeighboursInPath = (tilesMap: Tile[][], [i, j]: Coord): Coord[] => {
  const _getNeighbours = (): Coord[] => {
    switch (tilesMap[i][j]) {
      case "-": {
        return [
          [i, j - 1],
          [i, j + 1],
        ];
      }
      case "|": {
        return [
          [i - 1, j],
          [i + 1, j],
        ];
      }
      case "F": {
        return [
          [i, j + 1],
          [i + 1, j],
        ];
      }
      case "L": {
        return [
          [i - 1, j],
          [i, j + 1],
        ];
      }
      case "7": {
        return [
          [i, j - 1],
          [i + 1, j],
        ];
      }
      case "J": {
        return [
          [i - 1, j],
          [i, j - 1],
        ];
      }
      default: {
        throw Error(`this is only for traces! Got ${tilesMap[i][j]} instead`);
      }
    }
  };
  return _getNeighbours();
};

const getPossibleValuesForDot = (tilesMap: Tile[][], [i, j]: Coord) => {
  const curTile = tilesMap[i][j];
  const n = tilesMap.length;
  const m = tilesMap[0].length;
  if (curTile !== ".") {
    throw Error("This is for dots only!");
  }
  const allNeighboursMap: {
    left: Coord;
    right: Coord;
    top: Coord;
    bottom: Coord;
  } = {
    left: [i, j - 1],
    right: [i, j + 1],
    top: [i - 1, j],
    bottom: [i + 1, j],
  };
  type PossibleValues = {
    left: Tile[];
    right: Tile[];
    top: Tile[];
    bottom: Tile[];
  };
  const possibleValuesMap: Record<
    Trace,
    {
      possibleValues: PossibleValues;
      bordersPredicate: (coord: Coord) => boolean;
    }
  > = {
    "-": {
      possibleValues: {
        left: ["-", "F", "L"],
        right: ["-", "J", "7"],
        top: ["-", "J", "L", "#"],
        bottom: ["-", "F", "7", "#"],
      },
      bordersPredicate: ([, j]) => j > 0 && j < m - 1,
    },
    "|": {
      bordersPredicate: ([i]) => i > 0 && i < n - 1,
      possibleValues: {
        left: ["|", "J", "7", "#"],
        right: ["|", "L", "F", "#"],
        top: ["|", "7", "F"],
        bottom: ["|", "L", "J"],
      },
    },
    F: {
      bordersPredicate: ([i, j]) => i < n - 1 && j < m - 1,
      possibleValues: {
        left: ["|", "7", "J", "#"],
        right: ["-", "7", "J"],
        top: ["-", "L", "J", "#"],
        bottom: ["|", "J", "L"],
      },
    },
    J: {
      bordersPredicate: ([i, j]) => i > 0 && j > 0,
      possibleValues: {
        left: ["-", "F", "L"],
        right: ["|", "F", "L", "#"],
        top: ["|", "F", "7"],
        bottom: ["-", "F", "7", "#"],
      },
    },
    L: {
      bordersPredicate: ([i, j]) => i > 0 && j < m - 1,
      possibleValues: {
        left: ["|", "7", "J", "#"],
        right: ["-", "7", "J"],
        top: ["|", "7", "F"],
        bottom: ["-", "7", "F", "#"],
      },
    },
    "7": {
      bordersPredicate: ([i, j]) => i < n - 1 && j > 0,
      possibleValues: {
        left: ["-", "L", "F"],
        right: ["|", "L", "F", "#"],
        top: ["-", "L", "J", "#"],
        bottom: ["|", "J", "L"],
      },
    },
  };
  return TRACES.filter((trace) => {
    const possibleValuesMapElement = possibleValuesMap[trace];
    if (!possibleValuesMapElement.bordersPredicate([i, j])) {
      return false;
    }
    return (["left", "right", "bottom", "top"] as const)
      .filter((side) => {
        const [si, sj] = allNeighboursMap[side];
        return si >= 0 && si < n && sj >= 0 && sj < m;
      })
      .every((side) => {
        const [si, sj] = allNeighboursMap[side];
        return [...possibleValuesMapElement.possibleValues[side], "."].includes(
          tilesMap[si][sj],
        );
      });
  });
};

const deduceLoopTiles = (tilesMap: Tile[][]) => {
  const obstaclesCount = tilesMap
    .map((row) => row.filter((tile) => tile === "#").length)
    .reduce((acc, val) => acc + val, 0);
  const queue: {
    curTilesMap: Tile[][];
    curVisited: Set<string>;
    curCoord: Coord;
  }[] = [
    {
      // curTilesMap: cloneTilesMap(tilesMap),
      curTilesMap: tilesMap,
      curVisited: new Set(),
      curCoord: [0, 0],
    },
  ];

  const n = tilesMap.length;
  const m = tilesMap[0].length;
  const totalTilesNumber = n * m - obstaclesCount;
  const cache: Set<string> = new Set();
  while (queue.length > 0) {
    const { curTilesMap, curVisited, curCoord } = queue.pop()!;
    const [i, j] = curCoord;
    const curTile = curTilesMap[i][j];
    const curCoordKey = `${coordKey(curCoord)}`;
    if (curVisited.has(curCoordKey)) {
      continue;
    }
    const newVisited = new Set(curVisited);
    // const cacheKey = `${curTile}::${curCoordKey}`;
    // if (cache.has(cacheKey)) {
    //   continue;
    // }
    // cache.add(cacheKey);
    newVisited.add(curCoordKey);
    if (newVisited.size === totalTilesNumber) {
      for (let ii = 0; ii < n; ii++) {
        for (let jj = 0; jj < m; jj++) {
          tilesMap[ii][jj] = curTilesMap[ii][jj];
        }
      }
      return;
    }

    if (isTileTrace(curTile)) {
      const neighbours = getNeighboursInPath(curTilesMap, curCoord).filter(
        (coord) => !newVisited.has(coordKey(coord)),
      );
      for (const neighbour of neighbours) {
        queue.push({
          curTilesMap: curTilesMap,
          curVisited: newVisited,
          curCoord: neighbour,
        });
      }
      continue;
    }
    if (curTile === ".") {
      const possibleValues = getPossibleValuesForDot(curTilesMap, curCoord);
      for (const possibleValue of possibleValues) {
        // const newTilesMap = cloneTilesMap(curTilesMap);
        // newTilesMap[i][j] = possibleValue;
        const newTilesMap = updateTilesMap(curTilesMap, [i, j], possibleValue);
        newVisited.delete(curCoordKey);
        queue.push({
          curTilesMap: newTilesMap,
          curVisited: newVisited,
          curCoord,
        });
        // const neighbours = getNeighboursInPath(newTilesMap, curCoord).filter(
        //   (coord) => !newVisited.has(coordKey(coord)),
        // );
        // for (const neighbour of neighbours) {
        //   queue.push({
        //     curTilesMap: newTilesMap,
        //     curVisited: newVisited,
        //     curCoord: neighbour,
        //   });
        // }
      }
    }
  }
  console.log("totalTilesNumber", totalTilesNumber);
  console.log("queue was drained");
};

const day9p2 = (rawInput: string) => {
  const tilesMap = parse(rawInput);
  deduceTilesMap(tilesMap);
  deduceLoopTiles(tilesMap);
  console.log(printify(tilesMap));
  return printPrice(tilesMap);
};

const smallerRawInput = `F-7#F7
L.....
F..JF.
L..7..
F.....
L-J#LJ`;

console.log(day9p2(smallerRawInput));
console.log(day9p2(smallRawInput));
console.log(day9p2(day9input));
