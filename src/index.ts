#!/usr/bin/env bun
import { existsSync } from "fs";

if (!existsSync(import.meta.dir + "/../native/index.js")) {
  console.error("Native module not built. Run:  bun run build:native\n");
  console.error("(requires Rust: https://rustup.rs)");
  process.exit(1);
}

import {
  fibonacci, isPrime, countPrimes, primeSum,
  factorial, gcd, collatzSteps, nQueens, levenshtein, mandelbrot,
} from "../native/index.js";
import {
  fibonacciTs, countPrimesTs, primeSumTs,
  factorialTs, gcdTs, collatzStepsTs, nQueensTs, levenshteinTs, mandelbrotTs,
} from "./ts-impl.ts";

function help() {
  const bin = "rs-ts";
  console.log(`
Usage:
  ${bin} fib <n>                  Compute nth Fibonacci (Rust)
  ${bin} isprime <n>              Check if n is prime (Rust)
  ${bin} primes <n>               Count primes up to n (Rust)
  ${bin} primesum <n>             Sum primes up to n (Rust)
  ${bin} fact <n>                 Compute n! (Rust, capped at 20)
  ${bin} gcd <a> <b>              Greatest common divisor (Rust)
  ${bin} collatz <n>              Collatz sequence steps (Rust)
  ${bin} nqueens <n>              Count n-queens solutions (Rust)
  ${bin} levenshtein <a> <b>      Edit distance between strings (Rust)
  ${bin} mandelbrot <w> <h> <i>   Mandelbrot escape times, w*h array (Rust)
  ${bin} bench                    Run all benchmarks
  ${bin} bench <func> [args]      Benchmark a specific function
`);
}

function runBench(label: string, rust: () => unknown, ts: () => unknown, iterations = 5) {
  rust(); ts();

  let rustTotal = 0, tsTotal = 0;

  for (let i = 0; i < iterations; i++) {
    const t0 = Bun.nanoseconds();
    const r = rust();
    const t1 = Bun.nanoseconds();
    const t2 = Bun.nanoseconds();
    const t = ts();
    const t3 = Bun.nanoseconds();

    rustTotal += t1 - t0;
    tsTotal += t3 - t2;

    if (r !== t) {
      console.log(`  Mismatch on iteration ${i}: Rust=${r}, TS=${t}`);
    }
  }

  const rustAvg = (rustTotal / iterations / 1000).toFixed(2);
  const tsAvg = (tsTotal / iterations / 1000).toFixed(2);
  const speedup = (tsTotal / rustTotal).toFixed(2);

  console.log(`  ${label}`);
  console.log(`    Rust: ${rustAvg} µs/op`);
  console.log(`    TS:   ${tsAvg} µs/op`);
  console.log(`    Speedup: ${speedup}x`);
}

function benchAll() {
  console.log(`\n--- fib(40) ---`);
  runBench("fib", () => fibonacci(40), () => fibonacciTs(40));

  console.log(`\n--- countPrimes(1,000,000) ---`);
  runBench("countPrimes", () => countPrimes(1_000_000), () => countPrimesTs(1_000_000));

  console.log(`\n--- primeSum(1,000,000) ---`);
  runBench("primeSum", () => primeSum(1_000_000), () => primeSumTs(1_000_000));

  console.log(`\n--- factorial(1000) ---`);
  runBench("factorial", () => factorial(1000), () => factorialTs(1000));

  console.log(`\n--- collatz(1,000,000) ---`);
  runBench("collatz", () => collatzSteps(1_000_000), () => collatzStepsTs(1_000_000));

  console.log(`\n--- nQueens(11) ---`);
  runBench("nQueens", () => nQueens(11), () => nQueensTs(11));

  console.log(`\n--- levenshtein("kitten","sitting") ---`);
  runBench("levenshtein", () => levenshtein("kitten", "sitting"), () => levenshteinTs("kitten", "sitting"));

  console.log(`\n--- mandelbrot(800,600,100) ---`);
  runBench("mandelbrot", () => mandelbrot(800, 600, 100), () => mandelbrotTs(800, 600, 100));
}

function parseIntOrExit(s: string, usage: string): number {
  const n = parseInt(s, 10);
  if (isNaN(n)) {
    console.log(`Usage: ${usage}`);
    process.exit(1);
  }
  return n;
}

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    help();
    return;
  }

  switch (args[0]) {
    case "fib": {
      const n = parseIntOrExit(args[1], "rs-ts fib <n>");
      console.log(`fib(${n}) = ${fibonacci(n)}`);
      break;
    }
    case "isprime": {
      const n = parseIntOrExit(args[1], "rs-ts isprime <n>");
      console.log(`isPrime(${n}) = ${isPrime(n)}`);
      break;
    }
    case "primes": {
      const n = parseIntOrExit(args[1], "rs-ts primes <n>");
      console.log(`countPrimes(${n}) = ${countPrimes(n)}`);
      break;
    }
    case "primesum": {
      const n = parseIntOrExit(args[1], "rs-ts primesum <n>");
      console.log(`primeSum(${n}) = ${primeSum(n)}`);
      break;
    }
    case "fact":
    case "factorial": {
      const n = parseIntOrExit(args[1], "rs-ts fact <n>");
      console.log(`factorial(${n}) = ${factorial(n)}`);
      break;
    }
    case "gcd": {
      const a = parseIntOrExit(args[1], "rs-ts gcd <a> <b>");
      const b = parseIntOrExit(args[2], "rs-ts gcd <a> <b>");
      console.log(`gcd(${a}, ${b}) = ${gcd(a, b)}`);
      break;
    }
    case "collatz": {
      const n = parseIntOrExit(args[1], "rs-ts collatz <n>");
      console.log(`collatzSteps(${n}) = ${collatzSteps(n)}`);
      break;
    }
    case "nqueens": {
      const n = parseIntOrExit(args[1], "rs-ts nqueens <n>");
      console.log(`nQueens(${n}) = ${nQueens(n)}`);
      break;
    }
    case "levenshtein": {
      const a = args[1] ?? "";
      const b = args[2] ?? "";
      console.log(`levenshtein(${JSON.stringify(a)}, ${JSON.stringify(b)}) = ${levenshtein(a, b)}`);
      break;
    }
    case "mandelbrot": {
      const w = parseIntOrExit(args[1], "rs-ts mandelbrot <w> <h> <max_iter>");
      const h = parseIntOrExit(args[2], "rs-ts mandelbrot <w> <h> <max_iter>");
      const i = parseIntOrExit(args[3], "rs-ts mandelbrot <w> <h> <max_iter>");
      const t0 = Bun.nanoseconds();
      const result = mandelbrot(w, h, i);
      const t1 = Bun.nanoseconds();
      console.log(`mandelbrot(${w}x${h}, max_iter=${i}): ${result.length} pixels, ${((t1 - t0) / 1e6).toFixed(2)} ms`);
      break;
    }
    case "bench": {
      const kind = args[1];
      if (!kind || kind === "all") {
        benchAll();
      } else {
        switch (kind) {
          case "fib": {
            const n = parseIntOrExit(args[2], "rs-ts bench fib <n>");
            console.log(`\n--- fib(${n}) ---`);
            runBench("fib", () => fibonacci(n), () => fibonacciTs(n));
            break;
          }
          case "primes": {
            const n = parseIntOrExit(args[2], "rs-ts bench primes <n>");
            console.log(`\n--- countPrimes(${n.toLocaleString()}) ---`);
            runBench("countPrimes", () => countPrimes(n), () => countPrimesTs(n));
            break;
          }
          case "primesum": {
            const n = parseIntOrExit(args[2], "rs-ts bench primesum <n>");
            console.log(`\n--- primeSum(${n.toLocaleString()}) ---`);
            runBench("primeSum", () => primeSum(n), () => primeSumTs(n));
            break;
          }
          case "fact":
          case "factorial": {
            const n = parseIntOrExit(args[2], "rs-ts bench fact <n>");
            console.log(`\n--- factorial(${n}) ---`);
            runBench("factorial", () => factorial(n), () => factorialTs(n));
            break;
          }
          case "collatz": {
            const n = parseIntOrExit(args[2], "rs-ts bench collatz <n>");
            console.log(`\n--- collatz(${n}) ---`);
            runBench("collatz", () => collatzSteps(n), () => collatzStepsTs(n));
            break;
          }
          case "nqueens": {
            const n = parseIntOrExit(args[2], "rs-ts bench nqueens <n>");
            console.log(`\n--- nQueens(${n}) ---`);
            runBench("nQueens", () => nQueens(n), () => nQueensTs(n));
            break;
          }
          case "levenshtein": {
            const a = args[2] ?? "kitten";
            const b = args[3] ?? "sitting";
            console.log(`\n--- levenshtein(${JSON.stringify(a)}, ${JSON.stringify(b)}) ---`);
            runBench("levenshtein", () => levenshtein(a, b), () => levenshteinTs(a, b));
            break;
          }
          case "mandelbrot": {
            const w = parseIntOrExit(args[2], "rs-ts bench mandelbrot <w> <h> <i>");
            const h = parseIntOrExit(args[3], "rs-ts bench mandelbrot <w> <h> <i>");
            const i = parseIntOrExit(args[4], "rs-ts bench mandelbrot <w> <h> <i>");
            console.log(`\n--- mandelbrot(${w}x${h}, ${i}) ---`);
            runBench("mandelbrot", () => mandelbrot(w, h, i), () => mandelbrotTs(w, h, i));
            break;
          }
          case "gcd": {
            const a = parseIntOrExit(args[2], "rs-ts bench gcd <a> <b>");
            const b = parseIntOrExit(args[3], "rs-ts bench gcd <a> <b>");
            console.log(`\n--- gcd(${a}, ${b}) ---`);
            runBench("gcd", () => gcd(a, b), () => gcdTs(a, b));
            break;
          }
          default:
            help();
        }
      }
      break;
    }
    default:
      help();
  }
}

main().catch(console.error);

