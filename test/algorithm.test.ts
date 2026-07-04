import { test, expect, describe } from "bun:test";
import {
  fibonacci, isPrime, countPrimes, primeSum,
  factorial, gcd, collatzSteps, nQueens, levenshtein, mandelbrot,
} from "../native/index.js";

describe("fibonacci properties", () => {
  test("fib(n) + fib(n+1) = fib(n+2)", () => {
    for (let n = 0; n < 80; n++) {
      const a = fibonacci(n);
      const b = fibonacci(n + 1);
      const c = fibonacci(n + 2);
      expect(a + b).toBe(c);
    }
  });
  test("fib is non-negative", () => {
    for (let n = 0; n <= 50; n++) {
      expect(fibonacci(n) >= 0n).toBe(true);
    }
  });
  test("fib(2n) parity follows pattern", () => {
    for (let n = 0; n < 30; n++) {
      const f = fibonacci(2 * n);
      const lastDigit = Number(f % 10n);
      expect([0, 1, 3, 5, 8]).toContain(lastDigit);
    }
  });
});

describe("gcd properties", () => {
  test("gcd(a, 0) = a", () => {
    for (const a of [1, 7, 42, 100, 999_999]) {
      expect(gcd(a, 0)).toBe(a);
    }
  });
  test("gcd(a, b) divides a and b", () => {
    const pairs: [number, number][] = [[48, 18], [1071, 462], [12345, 67890], [100, 75]];
    for (const [a, b] of pairs) {
      const g = gcd(a, b);
      expect(a % g).toBe(0);
      expect(b % g).toBe(0);
    }
  });
  test("gcd is symmetric", () => {
    const pairs: [number, number][] = [[48, 18], [100, 75], [1071, 462]];
    for (const [a, b] of pairs) {
      expect(gcd(a, b)).toBe(gcd(b, a));
    }
  });
});

describe("levenshtein properties", () => {
  test("reflexive: d(x, x) = 0", () => {
    for (const s of ["", "a", "hello", "kitten", "a longer string"]) {
      expect(levenshtein(s, s)).toBe(0);
    }
  });
  test("symmetric: d(x, y) = d(y, x)", () => {
    const pairs: [string, string][] = [
      ["kitten", "sitting"],
      ["flaw", "lawn"],
      ["intention", "execution"],
      ["a", "b"],
    ];
    for (const [a, b] of pairs) {
      expect(levenshtein(a, b)).toBe(levenshtein(b, a));
    }
  });
  test("triangle inequality: d(x, z) <= d(x, y) + d(y, z)", () => {
    const triples: [string, string, string][] = [
      ["cat", "bat", "rat"],
      ["abc", "abd", "abe"],
      ["hello", "world", "rust"],
    ];
    for (const [x, y, z] of triples) {
      const dxz = levenshtein(x, z);
      const dxy = levenshtein(x, y);
      const dyz = levenshtein(y, z);
      expect(dxz).toBeLessThanOrEqual(dxy + dyz);
    }
  });
  test("non-negative", () => {
    const pairs: [string, string][] = [["", "abc"], ["abc", ""], ["a", "b"], ["hello", "world"]];
    for (const [a, b] of pairs) {
      expect(levenshtein(a, b)).toBeGreaterThanOrEqual(0);
    }
  });
  test("bounded by max length", () => {
    const pairs: [string, string][] = [["abc", "def"], ["hello", "world"]];
    for (const [a, b] of pairs) {
      const m = Math.max(a.length, b.length);
      expect(levenshtein(a, b)).toBeLessThanOrEqual(m);
    }
  });
});

describe("isPrime properties", () => {
  test("primes in first 50 numbers", () => {
    const expected = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
    for (let n = 2; n <= 50; n++) {
      const expectedBool = expected.includes(n);
      expect(isPrime(n)).toBe(expectedBool);
    }
  });
  test("no composite is prime", () => {
    for (let n = 4; n <= 200; n++) {
      let hasDivisor = false;
      for (let i = 2; i * i <= n; i++) {
        if (n % i === 0) { hasDivisor = true; break; }
      }
      if (hasDivisor) {
        expect(isPrime(n)).toBe(false);
      }
    }
  });
  test("product of two primes is not prime", () => {
    const primes = [2, 3, 5, 7, 11, 13];
    for (const p of primes) {
      for (const q of primes) {
        if (p * q < 1000) {
          expect(isPrime(p * q)).toBe(false);
        }
      }
    }
  });
});

describe("countPrimes properties", () => {
  test("monotonically non-decreasing", () => {
    let prev = 0;
    for (let n = 1; n <= 200; n++) {
      const c = countPrimes(n);
      expect(c).toBeGreaterThanOrEqual(prev);
      prev = c;
    }
  });
  test("consistent with isPrime", () => {
    for (let n = 1; n <= 100; n++) {
      const total = countPrimes(n);
      const isP = isPrime(n) ? 1 : 0;
      const prev = n > 1 ? countPrimes(n - 1) : 0;
      expect(total - prev).toBe(isP);
    }
  });
});

describe("nQueens known sequence", () => {
  test("OEIS A000170 (n=0..15)", () => {
    const known = [1, 1, 0, 0, 2, 10, 4, 40, 92, 352, 724, 2680, 14200, 73712, 365596, 2279184];
    for (let n = 0; n < known.length; n++) {
      expect(nQueens(n)).toBe(known[n]);
    }
  });
});

describe("collatz properties", () => {
  test("terminates for all n in 1..1000", () => {
    for (let n = 1; n <= 1000; n++) {
      const steps = collatzSteps(n);
      expect(steps).toBeGreaterThan(0);
    }
  });
  test("even numbers have one fewer odd steps", () => {
    for (const n of [4, 8, 16, 100, 1000]) {
      const even = collatzSteps(n);
      const half = collatzSteps(Math.floor(n / 2));
      expect(even).toBe(half + 1);
    }
  });
});

describe("mandelbrot properties", () => {
  test("symmetric about y=0", () => {
    const w = 51, h = 21;
    const r = mandelbrot(w, h, 200);
    for (let py = 0; py < h; py++) {
      const mirror = h - 1 - py;
      if (mirror === py) continue;
      for (let px = 0; px < w; px++) {
        expect(r[py * w + px]).toBe(r[mirror * w + px]);
      }
    }
  });
  test("max value is bounded by max_iter", () => {
    const maxIter = 50;
    const r = mandelbrot(20, 20, maxIter);
    for (const v of r) {
      expect(v).toBeLessThanOrEqual(maxIter);
    }
  });
  test("cardioid pixel: 1000 iters at center", () => {
    const w = 1001, h = 501;
    const r = mandelbrot(w, h, 1000);
    expect(r[250 * w + 572]).toBe(1000);
  });
});

describe("factorial properties", () => {
  test("n! has ceil(n*log10(n/e)) digits asymptotically", () => {
    const n = 1000;
    const r = factorial(n);
    const expectedDigits = Math.ceil(n * Math.log10(n / Math.E)) + 1;
    expect(Math.abs(r.length - expectedDigits)).toBeLessThanOrEqual(5);
  });
  test("n! = n * (n-1)!", () => {
    for (let n = 2; n <= 10; n++) {
      const f1 = BigInt(factorial(n));
      const f2 = BigInt(n) * BigInt(factorial(n - 1));
      expect(f1).toBe(f2);
    }
  });
});
