const MAX_LENGTH = 2048;
const MAX_DEPTH = 64;
const NUMBER = /(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[Ee][+-]?[0-9]+)?/y;
const IDENTIFIER = /[A-Za-z_][A-Za-z_0-9]*/y;
const SPACE = /\s*/y;

type Evaluation = () => number;

export class ScoringExpressionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ScoringExpressionError";
  }
}

function finite(value: number): number {
  if (!Number.isFinite(value)) throw new ScoringExpressionError("Non-finite score");
  return value;
}

/** Parse the limited score grammar without executing any source as JavaScript. */
export function evaluateScoringExpr(expr: string, vars: Readonly<Record<string, number>>): number {
  if (expr.length > MAX_LENGTH) throw new ScoringExpressionError("Expression is too long");
  let cursor = 0;
  let depth = 0;

  function fail(message: string): never {
    throw new ScoringExpressionError(message + " (offset " + cursor + ")");
  }

  function space(): void {
    SPACE.lastIndex = cursor;
    SPACE.exec(expr);
    cursor = SPACE.lastIndex;
  }

  function take(token: string): boolean {
    space();
    if (!expr.startsWith(token, cursor)) return false;
    cursor += token.length;
    return true;
  }

  function expect(token: string): void {
    if (!take(token)) fail("Expected " + token);
  }

  function match(pattern: RegExp): string | undefined {
    space();
    pattern.lastIndex = cursor;
    const found = pattern.exec(expr);
    if (found) cursor = pattern.lastIndex;
    return found?.[0];
  }

  function nested(parse: () => Evaluation): Evaluation {
    if (++depth > MAX_DEPTH) fail("Expression is nested too deeply");
    const node = parse();
    depth--;
    return node;
  }

  function conditional(): Evaluation {
    const test = equality();
    if (!take("?")) return test;
    const yes = nested(conditional);
    expect(":");
    const no = nested(conditional);
    return () => (test() !== 0 ? yes() : no());
  }

  type Binary = (left: number, right: number) => number;
  type Operator = readonly [string, Binary];

  function chain(parse: () => Evaluation, operators: readonly Operator[]): Evaluation {
    let left = parse();
    for (;;) {
      const operator = operators.find(([token]) => take(token));
      if (!operator) return left;
      const previous = left;
      const right = parse();
      left = () => finite(operator[1](previous(), right()));
    }
  }

  function equality(): Evaluation {
    return chain(comparison, [
      ["==", (a, b) => Number(a === b)],
      ["!=", (a, b) => Number(a !== b)],
    ]);
  }

  function comparison(): Evaluation {
    return chain(sum, [
      ["<=", (a, b) => Number(a <= b)],
      [">=", (a, b) => Number(a >= b)],
      ["<", (a, b) => Number(a < b)],
      [">", (a, b) => Number(a > b)],
    ]);
  }

  function sum(): Evaluation {
    return chain(product, [
      ["+", (a, b) => a + b],
      ["-", (a, b) => a - b],
    ]);
  }

  function product(): Evaluation {
    return chain(unary, [
      ["*", (a, b) => a * b],
      ["/", (a, b) => a / b],
    ]);
  }

  function unary(): Evaluation {
    if (take("+")) return nested(unary);
    if (take("-")) {
      const arg = nested(unary);
      return () => -arg();
    }
    return primary();
  }

  function primary(): Evaluation {
    if (take("(")) {
      const result = nested(conditional);
      expect(")");
      return result;
    }
    const number = match(NUMBER);
    if (number !== undefined) {
      const value = finite(Number(number));
      return () => value;
    }
    const name = match(IDENTIFIER);
    if (name === undefined) fail("Expected a number, variable, or call");
    if (take("(")) return call(name);

    // Only explicit own data values are valid variables: never follow prototypes or getters.
    const value: unknown = Object.getOwnPropertyDescriptor(vars, name)?.value;
    if (typeof value !== "number") fail("Unknown or invalid variable " + name);
    const variable = finite(value);
    return () => variable;
  }

  function call(name: string): Evaluation {
    let math: (...values: number[]) => number;
    switch (name) {
      case "min":
        math = Math.min;
        break;
      case "max":
        math = Math.max;
        break;
      case "floor":
        math = Math.floor;
        break;
      case "ceil":
        math = Math.ceil;
        break;
      case "round":
        math = Math.round;
        break;
      default:
        fail("Unknown scoring function " + name);
    }
    const args: Evaluation[] = [];
    if (!take(")")) {
      do args.push(nested(conditional));
      while (take(","));
      expect(")");
    }
    if (args.length === 0 || (name !== "min" && name !== "max" && args.length !== 1)) {
      fail("Invalid argument count for " + name);
    }
    return () => finite(math(...args.map((arg) => arg())));
  }

  const evaluation = conditional();
  space();
  if (cursor !== expr.length) fail("Unexpected input");
  return evaluation();
}
