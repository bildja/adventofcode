import { day7input } from "./day7input";
import { Coord } from "../../utils/Coord";
import { init } from "z3-solver";

const smallRawInput = `A is at 10606,13707
B is +17,-161 from A
C is -91,+60 from D
E is at 10379,13888
G is +0,-0 from H
SHOVEL is between F and C
F is at 9960,13817
D is between E and B`;

type LocationInstructionAt = {
  type: "at";
  coord: Coord;
  location: string;
};

type LocationInstructionShift = {
  type: "shift";
  shift: Coord;
  from: string;
  location: string;
};

type LocationInstructionBetween = {
  type: "between";
  from1: string;
  from2: string;
  location: string;
};

type LocationInstruction =
  | LocationInstructionAt
  | LocationInstructionShift
  | LocationInstructionBetween;

const parse = (rawInput: string): LocationInstruction[] => {
  const parseInstruction = (line: string): LocationInstruction => {
    const atMatch = line.match(/^(\w+) is at (\d+),(\d+)$/);
    if (atMatch) {
      const [, location, xRaw, yRaw] = atMatch;
      return {
        location,
        type: "at",
        coord: [Number(xRaw), Number(yRaw)],
      };
    }
    const betweenMatch = line.match(/^(\w+) is between (\w+) and (\w+)$/);
    if (betweenMatch) {
      const [, location, from1, from2] = betweenMatch;
      return {
        type: "between",
        location,
        from1,
        from2,
      };
    }
    const shiftMatch = line.match(/(\w+) is ([+\-]\d+),([+\-]\d+) from (\w+)$/);
    if (!shiftMatch) {
      throw Error(`Could not parse ${line}`);
    }
    const [, location, xRaw, yRaw, from] = shiftMatch;
    return {
      type: "shift",
      location,
      shift: [Number(xRaw), Number(yRaw)],
      from,
    };
  };

  return rawInput.split("\n").map(parseInstruction);
};

const day7p1 = (rawInput: string, lookingFor: string = "SHOVEL") => {
  const locationInstructions: Record<string, LocationInstruction> = parse(
    rawInput,
  ).reduce((acc, val) => {
    return {
      ...acc,
      [val.location]: val,
    };
  }, {});

  const find = (location: string): Coord => {
    const locationInstruction = locationInstructions[location];
    if (!locationInstruction) {
      throw Error(`No location instruction found for ${location}`);
    }
    switch (locationInstruction.type) {
      case "at": {
        return locationInstruction.coord;
      }
      case "shift": {
        const [fromX, fromY] = find(locationInstruction.from);
        const [shiftX, shiftY] = locationInstruction.shift;
        return [fromX + shiftX, fromY + shiftY];
      }
      case "between": {
        const { from1, from2 } = locationInstruction;
        const [x1, y1] = find(from1);
        const [x2, y2] = find(from2);
        return [(x1 + x2) / 2, (y1 + y2) / 2];
      }
      default: {
        throw Error("what default");
      }
    }
  };
  return find(lookingFor);
};

console.log(day7p1(smallRawInput));
console.log(day7p1(day7input));

const day7p2 = async (rawInput: string) => {
  const locationInstructions = parse(rawInput);
  const { Context } = await init();
  const { Solver, Int, Real } = Context("main");
  const solver = new Solver();
  for (const locationInstruction of locationInstructions) {
    const { location } = locationInstruction;
    switch (locationInstruction.type) {
      case "at": {
        const [x, y] = locationInstruction.coord;
        solver.add(Real.const(`${location}_x`).eq(x));
        solver.add(Real.const(`${location}_y`).eq(y));
        break;
      }
      case "shift": {
        const {
          shift: [shiftX, shiftY],
          from,
        } = locationInstruction;
        solver.add(
          Real.const(`${location}_x`).eq(Real.const(`${from}_x`).add(shiftX)),
        );
        solver.add(
          Real.const(`${location}_y`).eq(Real.const(`${from}_y`).add(shiftY)),
        );
        break;
      }
      case "between": {
        const { from1, from2 } = locationInstruction;
        solver.add(
          Real.const(`${location}_x`).eq(
            Real.const(`${from1}_x`)
              .add(Real.const(`${from2}_x`))
              .div(2),
          ),
        );
        solver.add(
          Real.const(`${location}_y`).eq(
            Real.const(`${from1}_y`)
              .add(Real.const(`${from2}_y`))
              .div(2),
          ),
        );
        break;
      }
      default:
        break;
    }
  }
  const sat = await solver.check();
  if (sat !== "sat") {
    throw Error("unsolvable :shrug:");
  }

  return (
    await Promise.all([
      solver.model().eval(Real.const(`X_x`)).toString(),
      solver.model().eval(Real.const(`X_y`)).toString(),
    ])
  ).map(Number);
};

day7p2(day7input).then((result) => {
  console.log(result);
});
