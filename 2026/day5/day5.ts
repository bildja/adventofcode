import { day5input } from "./day5input";

const smallRawInput = `[9] [*9] [/2] [1->9] [oct] [bksp]`;

type Concat = {
  type: "concat";
  value: number;
};

type Multiply = {
  type: "multiply";
  value: number;
};

type Divide = {
  type: "divide";
  value: number;
};

type Convert = {
  type: "convert";
  from: number;
  to: number;
};

type Oct = {
  type: "oct";
};

type Backspace = {
  type: "backspace";
};

type Operation = Concat | Multiply | Divide | Convert | Oct | Backspace;

const isNumber = (val: string) => !isNaN(Number(val));

const parse = (rawInput: string): Operation[] =>
  rawInput
    .split(" ")
    .map((rawOp) => rawOp.slice(1, -1))
    .map((rawOp) => {
      if (isNumber(rawOp)) {
        return {
          type: "concat",
          value: Number(rawOp),
        };
      }
      if (rawOp[0] === "*") {
        return {
          type: "multiply",
          value: Number(rawOp.slice(1)),
        };
      }
      if (rawOp[0] === "/") {
        return {
          type: "divide",
          value: Number(rawOp.slice(1)),
        };
      }
      if (rawOp.includes("->")) {
        const [from, to] = rawOp.split("->").map(Number);
        return {
          type: "convert",
          from,
          to,
        };
      }

      if (rawOp === "oct") {
        return {
          type: "oct",
        };
      }
      if (rawOp === "bksp") {
        return {
          type: "backspace",
        };
      }
      throw Error(`unknown type ${rawOp}`);
    });

const doApplyOperation = (currentValue: number, operation: Operation) => {
  switch (operation.type) {
    case "concat": {
      return currentValue * 10 + operation.value;
    }
    case "multiply": {
      return currentValue * operation.value;
    }
    case "divide": {
      return Math.floor(currentValue / operation.value);
    }
    case "convert": {
      return Number(
        String(currentValue).replaceAll(
          String(operation.from),
          String(operation.to),
        ),
      );
    }

    case "oct": {
      return Number(currentValue.toString(8));
    }
    case "backspace": {
      return Math.floor(currentValue / 10);
    }
    default:
      return 0;
  }
};

const applyOperation = (currentValue: number, operation: Operation) => {
  const newValue = doApplyOperation(currentValue, operation);
  return newValue > 9999 ? currentValue : newValue;
};

const day5p1 = (rawInput: string) => {
  const operations = parse(rawInput);
  const queue: { operation: Operation; curValue: number; count: number }[] =
    operations.map((operation) => ({
      operation,
      curValue: 0,
      count: 0,
    }));
  const allValues: Set<number> = new Set();
  const maxButtonClicks = 3;

  while (queue.length > 0) {
    const { operation, curValue, count } = queue.shift()!;
    const newValue = applyOperation(curValue, operation);
    const newCount = count + 1;
    if (newCount === maxButtonClicks) {
      allValues.add(newValue);
      continue;
    }
    queue.push(
      ...operations.map((op) => ({
        operation: op,
        curValue: newValue,
        count: newCount,
      })),
    );
  }

  return Array.from(allValues).reduce((acc, val) => acc + val, 0);
};

console.log(day5p1(smallRawInput));
console.log(day5p1(day5input));

const serializeOperation = (operation: Operation): string => {
  switch (operation.type) {
    case "concat": {
      return `[${operation.value}]`;
    }
    case "multiply": {
      return `[*${operation.value}]`;
    }
    case "divide": {
      return `[/${operation.value}]`;
    }
    case "convert": {
      return `[${operation.from}->${operation.to}]`;
    }
    case "oct": {
      return "oct";
    }
    case "backspace": {
      return "backspace";
    }
    default:
      throw Error(`missed in serialization ${operation}`);
  }
};

const day5p2 = (rawInput: string) => {
  const operations = parse(rawInput);
  const queue: { operation: Operation; curValue: number; count: number }[] =
    operations.map((operation) => ({
      operation,
      curValue: 0,
      count: 0,
    }));
  const allValues: Set<number> = new Set();
  const visited: Set<string> = new Set();

  while (queue.length > 0) {
    const { operation, curValue, count } = queue.shift()!;
    const visitedKey = `${serializeOperation(operation)}:${curValue}`;
    if (visited.has(visitedKey)) {
      continue;
    }
    visited.add(visitedKey);
    const newValue = applyOperation(curValue, operation);
    const newCount = count + 1;
    allValues.add(newValue);
    queue.push(
      ...operations.map((op) => ({
        operation: op,
        curValue: newValue,
        count: newCount,
      })),
    );
  }

  return Array.from(allValues).reduce((acc, val) => acc + val, 0);
};

console.log(day5p2(smallRawInput));
console.log(day5p2(day5input));
