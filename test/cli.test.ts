import { test, expect, describe } from "bun:test";

const PROJECT_DIR = import.meta.dir + "/..";

async function runCli(...args: string[]): Promise<{ stdout: string; stderr: string; exitCode: number }> {
  const proc = Bun.spawn(["bun", "run", "src/index.ts", ...args], {
    cwd: PROJECT_DIR,
    stdout: "pipe",
    stderr: "pipe",
  });
  const stdout = await new Response(proc.stdout).text();
  const stderr = await new Response(proc.stderr).text();
  const exitCode = await proc.exited;
  return { stdout, stderr, exitCode };
}

describe("CLI: simple commands", () => {
  test("fib 10 outputs 55", async () => {
    const r = await runCli("fib", "10");
    expect(r.exitCode).toBe(0);
    expect(r.stdout).toContain("fib(10) = 55");
  });
  test("fib 0 outputs 0", async () => {
    const r = await runCli("fib", "0");
    expect(r.exitCode).toBe(0);
    expect(r.stdout).toContain("fib(0) = 0");
  });
  test("isprime 7 outputs true", async () => {
    const r = await runCli("isprime", "7");
    expect(r.exitCode).toBe(0);
    expect(r.stdout).toContain("isPrime(7) = true");
  });
  test("isprime 9 outputs false", async () => {
    const r = await runCli("isprime", "9");
    expect(r.exitCode).toBe(0);
    expect(r.stdout).toContain("isPrime(9) = false");
  });
  test("primes 10 outputs 4", async () => {
    const r = await runCli("primes", "10");
    expect(r.exitCode).toBe(0);
    expect(r.stdout).toContain("countPrimes(10) = 4");
  });
  test("primesum 10 outputs 17n", async () => {
    const r = await runCli("primesum", "10");
    expect(r.exitCode).toBe(0);
    expect(r.stdout).toContain("primeSum(10) = 17");
  });
});

describe("CLI: new commands", () => {
  test("fact 5 outputs 120", async () => {
    const r = await runCli("fact", "5");
    expect(r.exitCode).toBe(0);
    expect(r.stdout).toContain("factorial(5) = 120");
  });
  test("fact 0 outputs 1", async () => {
    const r = await runCli("fact", "0");
    expect(r.exitCode).toBe(0);
    expect(r.stdout).toContain("factorial(0) = 1");
  });
  test("fact 1000 outputs 2568-digit number", async () => {
    const r = await runCli("fact", "1000");
    expect(r.exitCode).toBe(0);
    const match = r.stdout.match(/factorial\(1000\) = (\d+)/);
    expect(match).not.toBeNull();
    expect(match![1].length).toBe(2568);
  });
  test("gcd 48 18 outputs 6", async () => {
    const r = await runCli("gcd", "48", "18");
    expect(r.exitCode).toBe(0);
    expect(r.stdout).toContain("gcd(48, 18) = 6");
  });
  test("collatz 27 outputs 111", async () => {
    const r = await runCli("collatz", "27");
    expect(r.exitCode).toBe(0);
    expect(r.stdout).toContain("collatzSteps(27) = 111");
  });
  test("nqueens 8 outputs 92", async () => {
    const r = await runCli("nqueens", "8");
    expect(r.exitCode).toBe(0);
    expect(r.stdout).toContain("nQueens(8) = 92");
  });
  test("levenshtein kitten sitting outputs 3", async () => {
    const r = await runCli("levenshtein", "kitten", "sitting");
    expect(r.exitCode).toBe(0);
    expect(r.stdout).toContain("levenshtein(\"kitten\", \"sitting\") = 3");
  });
  test("mandelbrot 4 4 10 outputs 16 pixels", async () => {
    const r = await runCli("mandelbrot", "4", "4", "10");
    expect(r.exitCode).toBe(0);
    expect(r.stdout).toContain("16 pixels");
  });
});

describe("CLI: error handling", () => {
  test("no args shows help and exits 0", async () => {
    const r = await runCli();
    expect(r.exitCode).toBe(0);
    expect(r.stdout).toContain("Usage:");
  });
  test("unknown command shows help and exits 0", async () => {
    const r = await runCli("foobar");
    expect(r.exitCode).toBe(0);
    expect(r.stdout).toContain("Usage:");
  });
  test("fib with non-numeric arg exits 1", async () => {
    const r = await runCli("fib", "abc");
    expect(r.exitCode).toBe(1);
  });
  test("isprime with non-numeric arg exits 1", async () => {
    const r = await runCli("isprime", "xyz");
    expect(r.exitCode).toBe(1);
  });
});

describe("CLI: bench subcommand", () => {
  test("bench outputs Speedup lines", async () => {
    const r = await runCli("bench", "fib", "30");
    expect(r.exitCode).toBe(0);
    expect(r.stdout).toContain("Rust:");
    expect(r.stdout).toContain("TS:");
    expect(r.stdout).toContain("Speedup:");
  });
  test("bench all runs all benchmarks", async () => {
    const r = await runCli("bench");
    expect(r.exitCode).toBe(0);
    expect(r.stdout).toContain("fib");
    expect(r.stdout).toContain("countPrimes");
    expect(r.stdout).toContain("primeSum");
    expect(r.stdout).toContain("fact");
    expect(r.stdout).toContain("nQueens");
    expect(r.stdout).toContain("levenshtein");
    expect(r.stdout).toContain("mandelbrot");
  });
});

describe("CLI: native module not built (error path)", () => {
  test("when index.js missing, shows clear error", async () => {
    if (await Bun.file(`${PROJECT_DIR}/native/index.js`).exists()) {
      test.skip();
      return;
    }
    const r = await runCli("fib", "10");
    expect(r.exitCode).toBe(1);
    expect(r.stderr).toContain("Native module not built");
  });
});
