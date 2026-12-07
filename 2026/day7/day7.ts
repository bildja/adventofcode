import { day7input } from "./day7input";
import { Coord } from "../../utils/Coord";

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

type LocationInstructionOver = {
  type: "over";
  location: string;
  over: string;
  from2: string;
};

type LocationInstruction =
  | LocationInstructionAt
  | LocationInstructionShift
  | LocationInstructionBetween
  | LocationInstructionOver;

const parse = (rawInput: string): Record<string, LocationInstruction> => {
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

  const locationInstructions = rawInput.split("\n").map(parseInstruction);

  const locationsWithInstructions = new Set(
    locationInstructions.map(({ location }) => location),
  );

  const locationInstructionsWithOver = locationInstructions.reduce(
    (
      acc: LocationInstruction[],
      locationInstruction,
    ): LocationInstruction[] => {
      if (locationInstruction.type !== "between") {
        return [...acc, locationInstruction];
      }
      if (
        locationsWithInstructions.has(locationInstruction.from1) &&
        locationsWithInstructions.has(locationInstruction.from2)
      ) {
        acc.push(locationInstruction);
        return acc;
      }
      if (!locationsWithInstructions.has(locationInstruction.from1)) {
        acc.push({
          type: "over",
          location: locationInstruction.from1,
          over: locationInstruction.location,
          from2: locationInstruction.from2,
        });
      }
      if (!locationsWithInstructions.has(locationInstruction.from2)) {
        acc.push({
          type: "over",
          location: locationInstruction.from2,
          over: locationInstruction.location,
          from2: locationInstruction.from1,
        });
      }
      return acc;
    },
    [] as LocationInstruction[],
  );

  return locationInstructionsWithOver.reduce((acc, val) => {
    return {
      ...acc,
      [val.location]: val,
    };
  }, {});
};

const day7p1 = (rawInput: string, lookingFor: string = "SHOVEL") => {
  const locationInstructions = parse(rawInput);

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

const day7p2 = (rawInput: string) => {
  const locationInstructions = parse(rawInput);
  // for (const [location, locationInstruction] of Object.entries(
  //   locationInstructions,
  // )) {
  // }

  const memo = (findFn: (location: string) => Coord) => {
    return (location: string) => {
      if (locationInstructions[location].type === "at") {
        return locationInstructions[location].coord;
      }
      const coord = findFn(location);
      locationInstructions[location] = {
        type: "at",
        location,
        coord,
      };
      return coord;
    };
  };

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
      case "over": {
        const { over, from2 } = locationInstruction;
        const [overX, overY] = find(over);
        // overX = (x1 + x2) / 2;
        // 2 * overX - x2 = x1
        const [x2, y2] = find(from2);
        return [2 * overX - x2, 2 * overY - y2];
      }
      default: {
        throw Error("what default");
      }
    }
  };
  return find("WFFG");
  // return day7p1(rawInput, "QNCRK");
};

// console.log(day7p2(smallRawInput));
console.log(day7p2(day7input));
