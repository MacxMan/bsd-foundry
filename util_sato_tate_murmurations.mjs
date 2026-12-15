// Pure Node.js Zero-Dependency Sato-Tate Equidistribution vs CM Atom Engine,
// Tunnell's Congruent Number Criterion + Zagier's Exact 95-Digit BigInt Rational Point on n=157,
// Quadratic Twist Density, and He-Lee-Oliver-Pozdnyakov Murmurations.

import { absBig, analyzeCurve, gcdBig, isOnCurve, makePoint, qMake } from "./util_elliptic_exact.mjs";
import { computeApPrime, sievePrimes } from "./util_lfunction_certified.mjs";

// 1. Sato-Tate Normalized Frobenius Trace Moments:
// For good prime p, x_p = a_p / (2 sqrt(p)) in [-1, 1].
// Non-CM Sato-Tate (semicircle law (2/pi) sqrt(1 - x^2) dx):
//   E[x^{2k}] = C_k / 4^k  (Catalan numbers: k=1 -> 1/4 = 0.25, k=2 -> 2/16 = 0.125, k=3 -> 5/64 = 0.078125, k=4 -> 14/256 = 0.0546875)
//   E[x^{2k+1}] = 0, P(a_p = 0) -> 0.
// CM Elliptic Curve (e.g. 32a1: y^2 = x^3 - x, CM by Z[i]):
//   50% Dirac atom at 0 (inert primes p = 3 mod 4 have a_p = 0!), plus (1/(2*pi*sqrt(1-x^2))) on [-1,1]!
//   E[x^2] = 0.25, E[x^4] = 3/16 = 0.1875, E[x^6] = 5/32 = 0.15625, P(a_p = 0) -> 0.50!
export function computeSatoTateMoments(curve, primeBound = 2000) {
  const info = analyzeCurve(curve);
  const N = info.conductor;
  const primes = sievePrimes(primeBound).filter(p => p >= 5 && N % p !== 0);
  let count = 0, zeroCount = 0;
  let m1 = 0, m2 = 0, m3 = 0, m4 = 0, m6 = 0;
  let hasseViolations = 0;
  const hist = new Array(8).fill(0); // 8 bins on [-1, 1]

  for (const p of primes) {
    const ap = computeApPrime(curve.ainvs, p);
    const bound = 2 * Math.sqrt(p);
    if (Math.abs(ap) > bound + 1e-9) hasseViolations++;
    const x = ap / bound;
    count++;
    if (ap === 0) zeroCount++;
    const x2 = x * x;
    m1 += x;
    m2 += x2;
    m3 += x2 * x;
    m4 += x2 * x2;
    m6 += x2 * x2 * x2;
    const bin = Math.min(7, Math.max(0, Math.floor((x + 1) * 4)));
    hist[bin]++;
  }

  const moments = {
    m1: m1 / count,
    m2: m2 / count,
    m3: m3 / count,
    m4: m4 / count,
    m6: m6 / count,
    zeroFraction: zeroCount / count,
  };
  const nonCMTarget = { m2: 0.25, m4: 0.125, m6: 0.078125, zeroFraction: 0.0 };
  const cmTarget = { m2: 0.25, m4: 0.1875, m6: 0.15625, zeroFraction: 0.5 };
  const distNonCM = Math.abs(moments.m4 - nonCMTarget.m4) + Math.abs(moments.m6 - nonCMTarget.m6) + Math.abs(moments.zeroFraction - nonCMTarget.zeroFraction);
  const distCM = Math.abs(moments.m4 - cmTarget.m4) + Math.abs(moments.m6 - cmTarget.m6) + Math.abs(moments.zeroFraction - cmTarget.zeroFraction);

  return {
    label: curve.label,
    conductor: N,
    primesUsed: count,
    hasseViolations,
    moments,
    distNonCM,
    distCM,
    classifiedCM: distCM < distNonCM,
    histogram8: hist,
  };
}

// 2. Tunnell's Theorem (1983) for Congruent Numbers n (squarefree positive integer):
// For odd squarefree n:
//   A(n) = #{(x,y,z) in Z^3 : 2x^2 + y^2 + 8z^2 = n}
//   B(n) = #{(x,y,z) in Z^3 : 2x^2 + y^2 + 32z^2 = n}
//   If n is congruent => A(n) = 2 B(n) (unconditional via Waldspurger + Coates-Wiles!).
//   Conversely, weak BSD for E_n: y^2 = x^3 - n^2 x implies A(n) = 2 B(n) => n is congruent!
// For even squarefree n = 2m (m odd):
//   C(m) = #{(x,y,z) in Z^3 : 4x^2 + y^2 + 8z^2 = m}
//   D(m) = #{(x,y,z) in Z^3 : 4x^2 + y^2 + 32z^2 = m}
//   If n is congruent => C(m) = 2 D(m).
export function tunnellCriterion(n) {
  const isEven = (n % 2 === 0);
  const target = isEven ? n / 2 : n;
  const cx = isEven ? 4 : 2;
  let countA = 0, countB = 0;
  const limX = Math.floor(Math.sqrt(target / cx));
  const limY = Math.floor(Math.sqrt(target));
  const limZ8 = Math.floor(Math.sqrt(target / 8));
  for (let x = -limX; x <= limX; x++) {
    const r1 = target - cx * x * x;
    if (r1 < 0) continue;
    for (let y = -limY; y <= limY; y++) {
      const r2 = r1 - y * y;
      if (r2 < 0) continue;
      if (r2 % 8 !== 0) continue;
      const z2 = r2 / 8;
      const z = Math.round(Math.sqrt(z2));
      if (z * z === z2) {
        const mult = z === 0 ? 1 : 2;
        countA += mult;
        if (z % 2 === 0) countB += mult;
      }
    }
  }
  return {
    n,
    parity: isEven ? "even" : "odd",
    A: countA,
    B: countB,
    tunnellPredictsCongruent: countA === 2 * countB,
    mod8: n % 8,
  };
}

export function isSquarefree(n) {
  for (let k = 2; k * k <= n; k++) if (n % (k * k) === 0) return false;
  return true;
}

// 3. Don Zagier's Famous Exact Minimal Rational Right Triangle for Congruent Number n = 157!
// Verifies in exact arbitrary-precision BigInt arithmetic:
//   (1) a^2 + b^2 = c^2 (Pythagorean right triangle)
//   (2) (1/2) * a * b = 157 (EXACT area 157!)
//   (3) Canonical bijection to a rational point P = (x, y) on E_157: y^2 = x^3 - 157^2 x
//       via x = (c/2)^2, y = (c/2) * (a^2 - b^2) / 4!
export function verifyZagier157Exact() {
  const aNum = 411340519227716149383203n;
  const aDen = 21666555693714761309610n;
  const bNum = 6803298487826435051217540n;
  const bDen = 411340519227716149383203n;
  const cNum = 224403517704336969924557513090674863160948472041n;
  const cDen = 8912332268928859588025535178967163570016480830n;

  // Verify gcd(aNum, aDen) = 1, etc.
  const a = qMake(aNum, aDen);
  const b = qMake(bNum, bDen);
  const c = qMake(cNum, cDen);

  // Check exact area: a * b = 2 * 157 = 314
  const areaNum = a.n * b.n;
  const areaDen = 2n * a.d * b.d;
  const areaExact157 = areaNum === 157n * areaDen;

  // Check exact Pythagoras: (a.n/a.d)^2 + (b.n/b.d)^2 = (c.n/c.d)^2
  const lhsNum = a.n * a.n * b.d * b.d + b.n * b.n * a.d * a.d;
  const lhsDen = a.d * a.d * b.d * b.d;
  const pythagorasExact = lhsNum * c.d * c.d === c.n * c.n * lhsDen;

  // Map (a, b, c) -> point P = (x, y) on E_157: y^2 = x^3 - 157^2 x
  // Exact bijection: x = (c/2)^2, y = (c/2) * (b^2 - a^2) / 4 (or (a^2 - b^2)/4)
  const x = qMake(c.n * c.n, 4n * c.d * c.d);
  // y^2 = x * (x - 157) * (x + 157)
  // Note: x - 157 = (c^2 - 2ab)/4 = ((a-b)/2)^2, x + 157 = ((a+b)/2)^2
  // So y = (c/2) * ((b - a)/2) * ((b + a)/2) = c * (b^2 - a^2) / 8!
  const b2MinusA2Num = b.n * b.n * a.d * a.d - a.n * a.n * b.d * b.d;
  const b2MinusA2Den = b.d * b.d * a.d * a.d;
  const y = qMake(c.n * b2MinusA2Num, 8n * c.d * b2MinusA2Den);

  const E157 = { label: "E_157", ainvs: [0, 0, 0, -(157 * 157), 0] };
  const onCurveExact = isOnCurve(E157, makePoint(x, y));

  return {
    n: 157,
    areaExact157,
    pythagorasExact,
    onCurveExact,
    xNumDigits: absBig(x.n).toString().length,
    xDenDigits: x.d.toString().length,
    yNumDigits: absBig(y.n).toString().length,
    yDenDigits: y.d.toString().length,
    tunnellCheck: tunnellCriterion(157),
  };
}

// 4. He-Lee-Oliver-Pozdnyakov Murmuration Correlation Across Even-Rank vs Odd-Rank Curves:
// Compute the normalized Frobenius trace averages <a_p(E)>_{r even} vs <a_p(E)>_{r odd}
// over a deterministic ensemble of rank-0 and rank-1 curves (and quadratic twists of 11a1 & 37a1),
// measuring the oscillatory rank-sign bias (murmuration wave)!
export function computeMurmurationSignal(evenCurves, oddCurves, primeLimit = 250) {
  const primes = sievePrimes(primeLimit).filter(p => p >= 5);
  const rows = [];
  let sumBias = 0;
  let signChanges = 0;
  let prevDiff = 0;

  for (const p of primes) {
    let sumEven = 0, cntEven = 0;
    for (const c of evenCurves) {
      if (c.expectedN && c.expectedN % p === 0) continue;
      sumEven += computeApPrime(c.ainvs, p);
      cntEven++;
    }
    let sumOdd = 0, cntOdd = 0;
    for (const c of oddCurves) {
      if (c.expectedN && c.expectedN % p === 0) continue;
      sumOdd += computeApPrime(c.ainvs, p);
      cntOdd++;
    }
    const meanEven = sumEven / Math.max(1, cntEven);
    const meanOdd = sumOdd / Math.max(1, cntOdd);
    const diff = (meanEven - meanOdd) / Math.sqrt(p);
    sumBias += diff;
    if (prevDiff !== 0 && diff * prevDiff < 0) signChanges++;
    if (diff !== 0) prevDiff = diff;
    rows.push({ p, meanEven, meanOdd, normalizedDiff: diff });
  }

  return {
    evenCount: evenCurves.length,
    oddCount: oddCurves.length,
    primesChecked: primes.length,
    cumulativeNormalizedDiff: sumBias,
    meanNormalizedDiff: sumBias / primes.length,
    signChanges,
    first5: rows.slice(0, 5),
    last5: rows.slice(-5),
  };
}
