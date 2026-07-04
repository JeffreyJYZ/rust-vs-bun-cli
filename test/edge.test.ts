import { test, expect, describe } from "bun:test";
import {
  fibonacci, isPrime, countPrimes, primeSum,
  factorial, gcd, collatzSteps, nQueens, levenshtein, mandelbrot,
} from "../native/index.js";

describe("zero inputs", () => {
  test("countPrimes(0) = 0", () => expect(countPrimes(0)).toBe(0));
  test("countPrimes(1) = 0", () => expect(countPrimes(1)).toBe(0));
  test("primeSum(0) = 0n", () => expect(primeSum(0)).toBe(0n));
  test("primeSum(1) = 0n", () => expect(primeSum(1)).toBe(0n));
  test("gcd(0, 0) = 0", () => expect(gcd(0, 0)).toBe(0));
  test("collatz(0) = 0", () => expect(collatzSteps(0)).toBe(0));
  test("factorial(0) = '1'", () => expect(factorial(0)).toBe("1"));
  test("levenshtein('', '') = 0", () => expect(levenshtein("", "")).toBe(0));
});

describe("unit inputs", () => {
  test("countPrimes(2) = 1", () => expect(countPrimes(2)).toBe(1));
  test("primeSum(2) = 2n", () => expect(primeSum(2)).toBe(2n));
  test("gcd(1, 1) = 1", () => expect(gcd(1, 1)).toBe(1));
  test("collatz(1) = 0", () => expect(collatzSteps(1)).toBe(0));
  test("factorial(1) = '1'", () => expect(factorial(1)).toBe("1"));
  test("fibonacci(0) = 0n", () => expect(fibonacci(0)).toBe(0n));
  test("fibonacci(1) = 1n", () => expect(fibonacci(1)).toBe(1n));
});

describe("two boundary values", () => {
  test("countPrimes(3) = 2", () => expect(countPrimes(3)).toBe(2));
  test("countPrimes(4) = 2", () => expect(countPrimes(4)).toBe(2));
  test("countPrimes(5) = 3", () => expect(countPrimes(5)).toBe(3));
  test("primeSum(3) = 5n", () => expect(primeSum(3)).toBe(5n));
  test("primeSum(4) = 5n", () => expect(primeSum(4)).toBe(5n));
  test("primeSum(5) = 10n", () => expect(primeSum(5)).toBe(10n));
});

describe("very small grids", () => {
  test("mandelbrot(0, 0) returns empty", () => {
    const r = mandelbrot(0, 0, 10);
    expect(r.length).toBe(0);
  });
  test("mandelbrot(1, 0) returns empty", () => {
    const r = mandelbrot(1, 0, 10);
    expect(r.length).toBe(0);
  });
  test("mandelbrot(0, 1) returns empty", () => {
    const r = mandelbrot(0, 1, 10);
    expect(r.length).toBe(0);
  });
  test("mandelbrot(1, 1) returns 1 element", () => {
    const r = mandelbrot(1, 1, 10);
    expect(r.length).toBe(1);
  });
});

describe("n-queens trivial", () => {
  test("n=0 = 1 (empty board)", () => expect(nQueens(0)).toBe(1));
  test("n=1 = 1", () => expect(nQueens(1)).toBe(1));
  test("n=2 = 0", () => expect(nQueens(2)).toBe(0));
  test("n=3 = 0", () => expect(nQueens(3)).toBe(0));
});

describe("isPrime boundaries", () => {
  test("isPrime(2) = true (smallest prime)", () => expect(isPrime(2)).toBe(true));
  test("isPrime(4) = false (smallest composite)", () => expect(isPrime(4)).toBe(false));
  test("isPrime(0xFFFFFFFF) = false", () => expect(isPrime(0xFFFFFFFF)).toBe(false));
});

describe("stress inputs", () => {
  test("countPrimes(2^20) = 82025", () => {
    expect(countPrimes(1 << 20)).toBe(82025);
  });
  test("countPrimes(2^24) = 1077871", () => {
    expect(countPrimes(1 << 24)).toBe(1077871);
  });
  test("large fibonacci equals u64 max for n=93", () => {
    expect(fibonacci(93)).toBe(12200160415121876738n);
  });
  test("mandelbrot 1M pixel grid completes", () => {
    const r = mandelbrot(1000, 1000, 200);
    expect(r.length).toBe(1_000_000);
  });
});

describe("levenshtein edges", () => {
  test("single character insertions", () => {
    expect(levenshtein("a", "ab")).toBe(1);
    expect(levenshtein("ab", "a")).toBe(1);
    expect(levenshtein("ab", "ba")).toBe(2);
  });
  test("unicode strings", () => {
    expect(levenshtein("🎉", "🎊")).toBe(1);
    expect(levenshtein("日本語", "日本")).toBe(1);
  });
  test("long strings", () => {
    const a = "a".repeat(100);
    const b = "b".repeat(100);
    expect(levenshtein(a, b)).toBe(100);
  });
});
