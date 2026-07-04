export function fibonacciTs(n: number): bigint {
  function fib(k: number): [bigint, bigint] {
    if (k === 0) return [0n, 1n];
    const [a, b] = fib(k >> 1);
    const c = a * (2n * b - a);
    const d = a * a + b * b;
    return k & 1 ? [d, c + d] : [c, d];
  }
  return fib(n)[0];
}

export function countPrimesTs(n: number): number {
  if (n < 2) return 0;
  const isPrime = new Uint8Array(n + 1).fill(1);
  isPrime[0] = 0;
  isPrime[1] = 0;
  let count = 0;
  for (let i = 2; i <= n; i++) {
    if (isPrime[i]) {
      count++;
      const step = i;
      let multiple = i * i;
      if (multiple > n) continue;
      for (let j = multiple; j <= n; j += step) {
        isPrime[j] = 0;
      }
    }
  }
  return count;
}

export function primeSumTs(n: number): bigint {
  if (n < 2) return 0n;
  const isPrime = new Uint8Array(n + 1).fill(1);
  isPrime[0] = 0;
  isPrime[1] = 0;
  let sum = 0n;
  for (let i = 2; i <= n; i++) {
    if (isPrime[i]) {
      sum += BigInt(i);
      const step = i;
      let multiple = i * i;
      if (multiple > n) continue;
      for (let j = multiple; j <= n; j += step) {
        isPrime[j] = 0;
      }
    }
  }
  return sum;
}

export function factorialTs(n: number): string {
  if (n === 0 || n === 1) return "1";
  let result = 1n;
  for (let i = 2n; i <= BigInt(n); i++) {
    result *= i;
  }
  return result.toString();
}

export function gcdTs(a: number, b: number): number {
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  return a;
}

export function collatzStepsTs(n: number): number {
  if (n < 2) return 0;
  let x = BigInt(n);
  let steps = 0;
  while (x !== 1n) {
    if (x % 2n === 0n) x /= 2n;
    else x = 3n * x + 1n;
    steps++;
  }
  return steps;
}

export function nQueensTs(n: number): number {
  function solve(row: number, queens: number[]): number {
    if (row === n) return 1;
    let count = 0;
    for (let col = 0; col < n; col++) {
      let safe = true;
      for (let i = 0; i < row; i++) {
        if (queens[i] === col || Math.abs(queens[i] - col) === row - i) {
          safe = false;
          break;
        }
      }
      if (safe) {
        queens[row] = col;
        count += solve(row + 1, queens);
      }
    }
    return count;
  }
  if (n === 0) return 1;
  return solve(0, []);
}

export function levenshteinTs(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const prev = new Array(n + 1);
  const curr = new Array(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= n; j++) prev[j] = curr[j];
  }
  return prev[n];
}

export function mandelbrotTs(width: number, height: number, maxIter: number): number[] {
  const result: number[] = new Array(width * height);
  for (let py = 0; py < height; py++) {
    const y0 = (py / height) * 2.0 - 1.0;
    for (let px = 0; px < width; px++) {
      const x0 = (px / width) * 3.5 - 2.5;
      let x = 0.0;
      let y = 0.0;
      let iter = 0;
      while (x * x + y * y < 4.0 && iter < maxIter) {
        const xtemp = x * x - y * y + x0;
        y = 2.0 * x * y + y0;
        x = xtemp;
        iter++;
      }
      result[py * width + px] = iter;
    }
  }
  return result;
}
