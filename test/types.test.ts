import { test, expect, describe } from "bun:test";
import {
  fibonacci, isPrime, countPrimes, primeSum,
  factorial, gcd, collatzSteps, nQueens, levenshtein, mandelbrot,
} from "../native/index.js";

describe("return types", () => {
  test("fibonacci returns bigint", () => {
    expect(typeof fibonacci(0)).toBe("bigint");
    expect(typeof fibonacci(10)).toBe("bigint");
  });
  test("isPrime returns boolean", () => {
    expect(typeof isPrime(2)).toBe("boolean");
    expect(typeof isPrime(4)).toBe("boolean");
  });
  test("countPrimes returns number", () => {
    expect(typeof countPrimes(10)).toBe("number");
    expect(Number.isInteger(countPrimes(10))).toBe(true);
  });
  test("primeSum returns bigint", () => {
    expect(typeof primeSum(10)).toBe("bigint");
  });
  test("factorial returns string", () => {
    expect(typeof factorial(10)).toBe("string");
  });
  test("gcd returns number", () => {
    expect(typeof gcd(12, 8)).toBe("number");
  });
  test("collatzSteps returns number", () => {
    expect(typeof collatzSteps(7)).toBe("number");
    expect(Number.isInteger(collatzSteps(7))).toBe(true);
  });
  test("nQueens returns number", () => {
    expect(typeof nQueens(8)).toBe("number");
  });
  test("levenshtein returns number", () => {
    expect(typeof levenshtein("a", "b")).toBe("number");
  });
  test("mandelbrot returns array of numbers", () => {
    const r = mandelbrot(2, 2, 10);
    expect(Array.isArray(r)).toBe(true);
    expect(r.length).toBe(4);
    for (const v of r) {
      expect(typeof v).toBe("number");
    }
  });
});

describe("bigint return values are well-formed", () => {
  test("fibonacci never returns NaN or 0 for n>=1", () => {
    for (let n = 1; n <= 50; n++) {
      const v = fibonacci(n);
      expect(v).toBeGreaterThan(0n);
    }
  });
  test("primeSum is non-negative", () => {
    for (const n of [0, 1, 2, 10, 100]) {
      expect(primeSum(n) >= 0n).toBe(true);
    }
  });
});

describe("string return values are well-formed", () => {
  test("factorial contains only digits", () => {
    for (const n of [0, 1, 5, 10, 50, 100, 1000]) {
      const s = factorial(n);
      expect(/^\d+$/.test(s)).toBe(true);
    }
  });
  test("factorial(0) and factorial(1) are '1'", () => {
    expect(factorial(0)).toBe("1");
    expect(factorial(1)).toBe("1");
  });
});

describe("array return values are well-formed", () => {
  test("mandelbrot dimensions match w*h", () => {
    for (const [w, h] of [[1, 1], [10, 5], [100, 200], [1, 1000]]) {
      const r = mandelbrot(w, h, 50);
      expect(r.length).toBe(w * h);
    }
  });
  test("mandelbrot all values in [0, maxIter]", () => {
    const maxIter = 100;
    const r = mandelbrot(50, 50, maxIter);
    for (const v of r) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(maxIter);
    }
  });
});
