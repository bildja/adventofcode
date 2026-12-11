import { day11input } from "./day11input";

const smallRawInput = `acc = acc + 48 if acc < 460
acc = 1538 - acc
acc = 2109 - acc if acc > 1055
acc = acc + 513
acc = acc + -8 if acc > 1554
acc = 3937 - acc
acc = 4773 - acc if acc > 2385
acc = acc + 1 if acc > 2380
acc = 4765 - acc if acc < 2382
acc = acc + -1 if acc < 2384
acc = 4769 - acc if acc < 2385
acc = acc + -359`;

type Cmp = ">" | "<";
type Condition = {
  type: Cmp;
  value: number;
};

type Operation = {
  type: "add" | "sub";
  x: number;
  condition?: Condition;
};

const parse = (rawInput: string): Operation[] =>
  rawInput.split("\n").map((row) => {
    const conditionRe = /if acc ([<>]) (-?\d+)$/;
    const addRe = /acc \+ (-?\d+)/;
    const subRe = /(-?\d+) - acc/;

    let operation: Operation | null = null;
    const addMatch = row.match(addRe);
    if (addMatch) {
      operation = {
        type: "add",
        x: Number(addMatch[1]),
      };
    }
    const subMatch = row.match(subRe);
    if (subMatch) {
      operation = {
        type: "sub",
        x: Number(subMatch[1]),
      };
    }

    if (operation === null) {
      throw Error(`could not parse row "${row}"`);
    }
    const conditionMatch = row.match(conditionRe);
    if (conditionMatch) {
      operation.condition = {
        type: conditionMatch[1] as Cmp,
        value: Number(conditionMatch[2]),
      };
    }
    return operation;
  });

const processOperation = (acc: number, operation: Operation) => {
  const opHandlers = {
    add: (x: number) => acc + x,
    sub: (x: number) => x - acc,
  };
  const conditionHandlers = {
    ">": (value: number) => acc > value,
    "<": (value: number) => acc < value,
  };
  if (
    operation.condition &&
    !conditionHandlers[operation.condition.type](operation.condition.value)
  ) {
    return acc;
  }
  return opHandlers[operation.type](operation.x);
};

const day11p1 = (rawInput: string) =>
  parse(rawInput).reduce(processOperation, 2026);

console.log(day11p1(smallRawInput));
console.log(day11p1(day11input));
