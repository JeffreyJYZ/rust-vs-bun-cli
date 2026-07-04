use napi_derive::napi;

#[napi]
pub fn fibonacci(n: u32) -> u64 {
    fn fib(n: u32) -> (u64, u64) {
        if n == 0 {
            return (0, 1);
        }
        let (a, b) = fib(n >> 1);
        let c = a * (b * 2 - a);
        let d = a * a + b * b;
        if n & 1 == 1 {
            (d, c + d)
        } else {
            (c, d)
        }
    }
    fib(n).0
}

#[napi]
pub fn is_prime(n: u32) -> bool {
    if n < 2 {
        return false;
    }
    if n == 2 {
        return true;
    }
    if n % 2 == 0 {
        return false;
    }
    let mut i = 3u32;
    while i * i <= n {
        if n % i == 0 {
            return false;
        }
        i += 2;
    }
    true
}

#[napi]
pub fn count_primes(n: u32) -> u32 {
    if n < 2 {
        return 0;
    }
    let n = n as usize;
    let mut is_prime = vec![true; n + 1];
    is_prime[0] = false;
    is_prime[1] = false;
    let mut count = 0u32;
    for i in 2..=n {
        if is_prime[i] {
            count += 1;
            let mut multiple = i.saturating_mul(i);
            if multiple <= n {
                while multiple <= n {
                    is_prime[multiple] = false;
                    multiple += i;
                }
            }
        }
    }
    count
}

#[napi]
pub fn prime_sum(n: u32) -> u64 {
    if n < 2 {
        return 0;
    }
    let n = n as usize;
    let mut is_prime = vec![true; n + 1];
    is_prime[0] = false;
    is_prime[1] = false;
    let mut sum: u64 = 0;
    for i in 2..=n {
        if is_prime[i] {
            sum += i as u64;
            let mut multiple = i.saturating_mul(i);
            if multiple <= n {
                while multiple <= n {
                    is_prime[multiple] = false;
                    multiple += i;
                }
            }
        }
    }
    sum
}

#[napi]
pub fn factorial(n: u32) -> String {
    let one = num_bigint::BigUint::from(1u32);
    let mut result = one.clone();
    for i in 2..=n {
        result *= i;
    }
    result.to_str_radix(10)
}

#[napi]
pub fn gcd(a: u32, b: u32) -> u32 {
    let mut a = a;
    let mut b = b;
    while b != 0 {
        let t = b;
        b = a % b;
        a = t;
    }
    a
}

#[napi]
pub fn collatz_steps(n: u32) -> u32 {
    if n < 2 {
        return 0;
    }
    let mut n = n as u64;
    let mut steps = 0u32;
    while n != 1 {
        if n % 2 == 0 {
            n /= 2;
        } else {
            n = 3 * n + 1;
        }
        steps += 1;
    }
    steps
}

#[napi]
pub fn n_queens(n: u32) -> u32 {
    fn solve(n: u32, cols: u32, diag1: u32, diag2: u32) -> u32 {
        if cols == (1u32 << n) - 1 {
            return 1;
        }
        let mut count = 0u32;
        let mut available = !cols & !diag1 & !diag2 & ((1u32 << n) - 1);
        while available != 0 {
            let bit = available & available.wrapping_neg();
            available ^= bit;
            count += solve(n, cols | bit, (diag1 | bit) << 1, (diag2 | bit) >> 1);
        }
        count
    }
    if n == 0 {
        return 1;
    }
    if n > 32 {
        return 0;
    }
    solve(n, 0, 0, 0)
}

#[napi]
pub fn levenshtein(a: String, b: String) -> u32 {
    let a_chars: Vec<char> = a.chars().collect();
    let b_chars: Vec<char> = b.chars().collect();
    let m = a_chars.len();
    let n = b_chars.len();
    if m == 0 {
        return n as u32;
    }
    if n == 0 {
        return m as u32;
    }
    let mut prev: Vec<u32> = (0..=n as u32).collect();
    let mut curr = vec![0u32; n + 1];
    for i in 1..=m {
        curr[0] = i as u32;
        for j in 1..=n {
            let cost = if a_chars[i - 1] == b_chars[j - 1] { 0 } else { 1 };
            curr[j] = (prev[j] + 1)
                .min(curr[j - 1] + 1)
                .min(prev[j - 1] + cost);
        }
        std::mem::swap(&mut prev, &mut curr);
    }
    prev[n]
}

#[napi]
pub fn mandelbrot(width: u32, height: u32, max_iter: u32) -> Vec<u32> {
    let w = width as f64;
    let h = height as f64;
    let mut result = Vec::with_capacity((width * height) as usize);
    for py in 0..height {
        let y0 = (py as f64 / h) * 2.0 - 1.0;
        for px in 0..width {
            let x0 = (px as f64 / w) * 3.5 - 2.5;
            let mut x = 0.0;
            let mut y = 0.0;
            let mut iter = 0u32;
            while x * x + y * y < 4.0 && iter < max_iter {
                let xtemp = x * x - y * y + x0;
                y = 2.0 * x * y + y0;
                x = xtemp;
                iter += 1;
            }
            result.push(iter);
        }
    }
    result
}
