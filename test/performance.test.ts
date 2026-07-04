import { test, expect, describe } from "bun:test";
import {
  fibonacci, countPrimes, primeSum, factorial,
  collatzSteps, nQueens, levenshtein, mandelbrot,
} from "../native/index.js";
import {
  fibonacciTs, countPrimesTs, primeSumTs, factorialTs,
  collatzStepsTs, nQueensTs, levenshteinTs, mandelbrotTs,
} from "../src/ts-impl.ts";

function medianTime(fn: () => void, iterations = 30): number {
  for (let i = 0; i < 3; i++) fn();
  const times: number[] = [];
  for (let i = 0; i < iterations; i++) {
    const t0 = performance.now();
    fn();
    times.push(performance.now() - t0);
  }
  times.sort((a, b) => a - b);
  return times[Math.floor(iterations / 2)];
}

function speedup(label: string, rust: () => unknown, ts: () => unknown, minSpeedup = 1.2) {
  test(`Rust is faster for ${label}`, () => {
    const rustMs = medianTime(() => rust());
    const tsMs = medianTime(() => ts());
    const speedup = tsMs / rustMs;
    console.log(`  ${label}: Rust ${rustMs.toFixed(2)}ms, TS ${tsMs.toFixed(2)}ms, ${speedup.toFixed(2)}x`);
    expect(speedup).toBeGreaterThanOrEqual(minSpeedup);
  });
}

describe("performance: Rust vs TypeScript", () => {
  speedup("countPrimes(1M)", () => countPrimes(1_000_000), () => countPrimesTs(1_000_000), 1.2);
  speedup("primeSum(1M)", () => primeSum(1_000_000), () => primeSumTs(1_000_000), 1.2);
  speedup("factorial(1000)", () => factorial(1000), () => factorialTs(1000), 1.0);
  speedup("nQueens(11)", () => nQueens(11), () => nQueensTs(11), 1.5);
  speedup("levenshtein", () => levenshtein("the quick brown fox", "the slow brown dog"), () => levenshteinTs("the quick brown fox", "the slow brown dog"), 1.0);
  speedup("mandelbrot(400x300, 100)", () => mandelbrot(400, 300, 100), () => mandelbrotTs(400, 300, 100), 1.2);
});

describe("performance: no warmup variance is wild", () => {
  test("fibonacci(500) consistent", () => {
    const a = medianTime(() => fibonacci(500), 20);
    const b = medianTime(() => fibonacci(500), 20);
    const ratio = Math.max(a, b) / Math.min(a, b);
    expect(ratio).toBeLessThan(3);
  });
  test("mandelbrot(200x200, 50) consistent", () => {
    const a = medianTime(() => mandelbrot(200, 200, 50), 10);
    const b = medianTime(() => mandelbrot(200, 200, 50), 10);
    const ratio = Math.max(a, b) / Math.min(a, b);
    expect(ratio).toBeLessThan(3);
  });
});
