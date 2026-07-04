import { test, expect, describe } from "bun:test";
import {
  fibonacci, isPrime, countPrimes, primeSum,
  factorial, gcd, collatzSteps, nQueens, levenshtein, mandelbrot,
} from "../native/index.js";
import {
  fibonacciTs, countPrimesTs, primeSumTs,
  factorialTs, gcdTs, collatzStepsTs, nQueensTs, levenshteinTs, mandelbrotTs,
} from "../src/ts-impl.ts";

describe("fibonacci", () => {
  test("base cases", () => {
    expect(fibonacci(0)).toBe(0n);
    expect(fibonacci(1)).toBe(1n);
  });
  test("known values", () => {
    expect(fibonacci(10)).toBe(55n);
    expect(fibonacci(20)).toBe(6765n);
    expect(fibonacci(30)).toBe(832040n);
    expect(fibonacci(40)).toBe(102334155n);
  });
  test("max u64 (n=93)", () => {
    expect(fibonacci(93)).toBe(12200160415121876738n);
  });
});

describe("isPrime", () => {
  test("small primes", () => {
    expect(isPrime(2)).toBe(true);
    expect(isPrime(3)).toBe(true);
    expect(isPrime(5)).toBe(true);
    expect(isPrime(7)).toBe(true);
    expect(isPrime(11)).toBe(true);
    expect(isPrime(13)).toBe(true);
  });
  test("non-primes", () => {
    expect(isPrime(0)).toBe(false);
    expect(isPrime(1)).toBe(false);
    expect(isPrime(4)).toBe(false);
    expect(isPrime(9)).toBe(false);
    expect(isPrime(100)).toBe(false);
  });
  test("large prime", () => {
    expect(isPrime(1_000_003)).toBe(true);
  });
  test("perfect square of prime", () => {
    expect(isPrime(49)).toBe(false);
  });
});

describe("countPrimes", () => {
  test("trivial cases", () => {
    expect(countPrimes(0)).toBe(0);
    expect(countPrimes(1)).toBe(0);
    expect(countPrimes(2)).toBe(1);
  });
  test("small range", () => {
    expect(countPrimes(10)).toBe(4);
    expect(countPrimes(100)).toBe(25);
  });
  test("1M primes", () => {
    expect(countPrimes(1_000_000)).toBe(78498);
  });
});

describe("primeSum", () => {
  test("trivial cases", () => {
    expect(primeSum(0)).toBe(0n);
    expect(primeSum(1)).toBe(0n);
    expect(primeSum(2)).toBe(2n);
  });
  test("sum of primes up to 10", () => {
    expect(primeSum(10)).toBe(17n);
  });
  test("sum of primes up to 100", () => {
    expect(primeSum(100)).toBe(1060n);
  });
});

describe("factorial", () => {
  test("small values", () => {
    expect(factorial(0)).toBe("1");
    expect(factorial(1)).toBe("1");
    expect(factorial(5)).toBe("120");
    expect(factorial(10)).toBe("3628800");
  });
  test("20! value", () => {
    expect(factorial(20)).toBe("2432902008176640000");
  });
  test("100! is correct length (158 digits)", () => {
    const r = factorial(100);
    expect(r.length).toBe(158);
  });
  test("10000! is correct length (35660 digits)", () => {
    const r = factorial(10000);
    expect(r.length).toBe(35660);
  });
});

describe("gcd", () => {
  test("coprime", () => {
    expect(gcd(17, 13)).toBe(1);
  });
  test("common factor", () => {
    expect(gcd(48, 18)).toBe(6);
    expect(gcd(100, 75)).toBe(25);
  });
  test("one is zero", () => {
    expect(gcd(0, 5)).toBe(5);
    expect(gcd(5, 0)).toBe(5);
  });
  test("equal numbers", () => {
    expect(gcd(42, 42)).toBe(42);
  });
});

describe("collatzSteps", () => {
  test("trivial", () => {
    expect(collatzSteps(0)).toBe(0);
    expect(collatzSteps(1)).toBe(0);
  });
  test("small values", () => {
    expect(collatzSteps(2)).toBe(1);
    expect(collatzSteps(3)).toBe(7);
    expect(collatzSteps(6)).toBe(8);
    expect(collatzSteps(27)).toBe(111);
  });
  test("long chain for 1M", () => {
    const steps = collatzSteps(1_000_000);
    expect(steps).toBeGreaterThan(100);
  });
});

describe("nQueens", () => {
  test("known values", () => {
    expect(nQueens(0)).toBe(1);
    expect(nQueens(1)).toBe(1);
    expect(nQueens(2)).toBe(0);
    expect(nQueens(3)).toBe(0);
    expect(nQueens(4)).toBe(2);
    expect(nQueens(5)).toBe(10);
    expect(nQueens(6)).toBe(4);
    expect(nQueens(7)).toBe(40);
    expect(nQueens(8)).toBe(92);
  });
});

describe("levenshtein", () => {
  test("identical strings", () => {
    expect(levenshtein("hello", "hello")).toBe(0);
  });
  test("one empty", () => {
    expect(levenshtein("", "abc")).toBe(3);
    expect(levenshtein("abc", "")).toBe(3);
  });
  test("classic example", () => {
    expect(levenshtein("kitten", "sitting")).toBe(3);
  });
  test("single substitution", () => {
    expect(levenshtein("flaw", "lawn")).toBe(2);
  });
  test("unicode", () => {
    expect(levenshtein("café", "cafe")).toBe(1);
  });
});

describe("mandelbrot", () => {
  test("small grid", () => {
    const r = mandelbrot(2, 2, 10);
    expect(r).toBeInstanceOf(Array);
    expect(r.length).toBe(4);
    expect(r.every(v => typeof v === "number")).toBe(true);
  });
  test("pixel inside main cardioid has high iteration count", () => {
    const w = 1001, h = 501;
    const r = mandelbrot(w, h, 1000);
    const inside = r[250 * w + 572];
    expect(inside).toBe(1000);
  });
  test("pixel far from set has low iteration count", () => {
    const r = mandelbrot(3, 1, 1000);
    expect(r[0]).toBeLessThan(10);
    expect(r[2]).toBeLessThan(10);
  });
  test("correct dimensions", () => {
    const r = mandelbrot(40, 30, 50);
    expect(r.length).toBe(40 * 30);
  });
});

describe("Rust ↔ TS cross-validation", () => {
  test("fibonacci matches", () => {
    for (let n = 0; n <= 78; n++) {
      expect(fibonacci(n)).toBe(fibonacciTs(n));
    }
  });
  test("countPrimes matches", () => {
    for (const n of [10, 100, 1000, 10000]) {
      expect(countPrimes(n)).toBe(countPrimesTs(n));
    }
  });
  test("primeSum matches", () => {
    for (const n of [10, 100, 1000, 10000]) {
      expect(primeSum(n)).toBe(primeSumTs(n));
    }
  });
  test("factorial matches for small n", () => {
    for (let n = 0; n <= 20; n++) {
      expect(factorial(n)).toBe(factorialTs(n));
    }
  });
  test("factorial matches for large n", () => {
    for (const n of [50, 100, 500, 1000]) {
      expect(factorial(n)).toBe(factorialTs(n));
    }
  });
  test("gcd matches", () => {
    const pairs: [number, number][] = [[48, 18], [100, 75], [17, 13], [1071, 462], [0, 5]];
    for (const [a, b] of pairs) {
      expect(gcd(a, b)).toBe(gcdTs(a, b));
    }
  });
  test("collatz matches", () => {
    for (const n of [1, 2, 3, 6, 27, 100, 1000]) {
      expect(collatzSteps(n)).toBe(collatzStepsTs(n));
    }
  });
  test("nQueens matches for n<=10", () => {
    for (let n = 0; n <= 10; n++) {
      expect(nQueens(n)).toBe(nQueensTs(n));
    }
  });
  test("levenshtein matches", () => {
    const pairs: [string, string][] = [
      ["", ""], ["abc", "abc"], ["", "abc"], ["kitten", "sitting"],
      ["flaw", "lawn"], ["intention", "execution"], ["rosettacode", "raisethysword"],
    ];
    for (const [a, b] of pairs) {
      expect(levenshtein(a, b)).toBe(levenshteinTs(a, b));
    }
  });
  test("mandelbrot matches for small grid", () => {
    const r = mandelbrot(20, 20, 50);
    const t = mandelbrotTs(20, 20, 50);
    expect(r).toEqual(t);
  });
  test("mandelbrot matches for larger grid", () => {
    const r = mandelbrot(100, 100, 200);
    const t = mandelbrotTs(100, 100, 200);
    expect(r).toEqual(t);
  });
});
