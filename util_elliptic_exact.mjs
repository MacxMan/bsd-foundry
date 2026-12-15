// Pure Node.js Zero-Dependency Exact BigInt Elliptic Curve Arithmetic,
// Nagell-Lutz Torsion Solver, Tate's Algorithm, and LMFDB Canonical Curve Atlas.

export function absBig(a) { return a < 0n ? -a : a; }

export function gcdBig(a, b) {
  a = absBig(a);
  b = absBig(b);
  while (b !== 0n) {
    const t = a % b;
    a = b;
    b = t;
  }
  return a;
}

export function lcmBig(a, b) {
  if (a === 0n || b === 0n) return 0n;
  return absBig((a / gcdBig(a, b)) * b);
}

export function qMake(n, d = 1n) {
  n = BigInt(n);
  d = BigInt(d);
  if (d === 0n) throw new Error("Division by zero in Q");
  if (n === 0n) return { n: 0n, d: 1n };
  if (d < 0n) { n = -n; d = -d; }
  const g = gcdBig(n, d);
  return { n: n / g, d: d / g };
}

export const Q_ZERO = Object.freeze({ n: 0n, d: 1n });
export const Q_ONE = Object.freeze({ n: 1n, d: 1n });

export function qAdd(a, b) { return qMake(a.n * b.d + b.n * a.d, a.d * b.d); }
export function qSub(a, b) { return qMake(a.n * b.d - b.n * a.d, a.d * b.d); }
export function qMul(a, b) { return qMake(a.n * b.n, a.d * b.d); }
export function qDiv(a, b) {
  if (b.n === 0n) throw new Error("Q divide by zero");
  return qMake(a.n * b.d, a.d * b.n);
}
export function qNeg(a) { return { n: -a.n, d: a.d }; }
export function qEq(a, b) { return a.n === b.n && a.d === b.d; }
export function qIsZero(a) { return a.n === 0n; }

export function qToFloat(q) {
  if (q.n === 0n) return 0;
  // Safe conversion even for huge BigInts (> 1e308)
  const sign = q.n < 0n ? -1 : 1;
  const an = absBig(q.n);
  const ad = q.d;
  const bn = an.toString(2).length;
  const bd = ad.toString(2).length;
  const shift = Math.max(0, Math.max(bn, bd) - 53);
  const sn = Number(an >> BigInt(shift));
  const sd = Number(ad >> BigInt(shift));
  if (sd === 0) {
    // Fallback with precision scaling
    const scaled = (an * (1n << 53n)) / ad;
    return sign * Number(scaled) / Math.pow(2, 53);
  }
  return sign * (sn / sd);
}

export function bigIntBitLength(n) {
  n = absBig(n);
  return n === 0n ? 0 : n.toString(2).length;
}

export function logBigInt(n) {
  n = absBig(n);
  if (n === 0n) return -Infinity;
  const bits = n.toString(2).length;
  if (bits <= 52) return Math.log(Number(n));
  const shift = bits - 52;
  const top = Number(n >> BigInt(shift));
  return Math.log(top) + shift * Math.LN2;
}

export function naiveLogHeightQ(q) {
  const m = absBig(q.n) > q.d ? absBig(q.n) : q.d;
  return logBigInt(m);
}

export function curveInvariants(ainvs) {
  const [a1, a2, a3, a4, a6] = ainvs.map(BigInt);
  const b2 = a1 * a1 + 4n * a2;
  const b4 = 2n * a4 + a1 * a3;
  const b6 = a3 * a3 + 4n * a6;
  const b8 = a1 * a1 * a6 + 4n * a2 * a6 - a1 * a3 * a4 + a2 * a3 * a3 - a4 * a4;
  const c4 = b2 * b2 - 24n * b4;
  const c6 = -b2 * b2 * b2 + 36n * b2 * b4 - 216n * b6;
  const delta = -b2 * b2 * b8 - 8n * b4 * b4 * b4 - 27n * b6 * b6 + 9n * b2 * b4 * b6;
  const j = delta === 0n ? null : qMake(c4 * c4 * c4, delta);
  return { a1, a2, a3, a4, a6, b2, b4, b6, b8, c4, c6, delta, j };
}

export const O_INF = Object.freeze({ inf: true });

export function makePoint(x, y) {
  return {
    inf: false,
    x: typeof x === "object" && "n" in x ? x : qMake(x, 1n),
    y: typeof y === "object" && "n" in y ? y : qMake(y, 1n),
  };
}

export function isOnCurve(E, P) {
  if (P.inf) return true;
  const [a1, a2, a3, a4, a6] = E.ainvs.map(v => qMake(v, 1n));
  const { x, y } = P;
  const lhs = qAdd(qAdd(qMul(y, y), qMul(a1, qMul(x, y))), qMul(a3, y));
  const x2 = qMul(x, x);
  const x3 = qMul(x2, x);
  const rhs = qAdd(qAdd(qAdd(x3, qMul(a2, x2)), qMul(a4, x)), a6);
  return qEq(lhs, rhs);
}

export function negPoint(E, P) {
  if (P.inf) return O_INF;
  const a1 = qMake(E.ainvs[0], 1n);
  const a3 = qMake(E.ainvs[2], 1n);
  return { inf: false, x: P.x, y: qNeg(qAdd(qAdd(P.y, qMul(a1, P.x)), a3)) };
}

export function pointEq(P, Q) {
  if (P.inf && Q.inf) return true;
  if (P.inf || Q.inf) return false;
  return qEq(P.x, Q.x) && qEq(P.y, Q.y);
}

export function addPoints(E, P, Q) {
  if (P.inf) return Q;
  if (Q.inf) return P;
  const [a1, a2, a3, a4] = E.ainvs.slice(0, 4).map(v => qMake(v, 1n));
  const negP = negPoint(E, P);
  if (pointEq(Q, negP)) return O_INF;

  let lam;
  if (qEq(P.x, Q.x)) {
    // Tangent line (doubling): lam = (3 x^2 + 2 a2 x + a4 - a1 y) / (2 y + a1 x + a3)
    const x2 = qMul(P.x, P.x);
    const num = qSub(
      qAdd(qAdd(qMul(qMake(3n), x2), qMul(qMake(2n), qMul(a2, P.x))), a4),
      qMul(a1, P.y)
    );
    const den = qAdd(qAdd(qMul(qMake(2n), P.y), qMul(a1, P.x)), a3);
    if (qIsZero(den)) return O_INF;
    lam = qDiv(num, den);
  } else {
    lam = qDiv(qSub(Q.y, P.y), qSub(Q.x, P.x));
  }

  const nu = qSub(P.y, qMul(lam, P.x));
  const x3 = qSub(qSub(qSub(qAdd(qMul(lam, lam), qMul(a1, lam)), a2), P.x), Q.x);
  const y3 = qSub(qNeg(qAdd(qMul(qAdd(lam, a1), x3), nu)), a3);
  return { inf: false, x: x3, y: y3 };
}

export function mulPoint(E, k, P) {
  k = BigInt(k);
  if (k === 0n || P.inf) return O_INF;
  let base = P;
  if (k < 0n) {
    base = negPoint(E, P);
    k = -k;
  }
  let res = O_INF;
  while (k > 0n) {
    if ((k & 1n) === 1n) res = addPoints(E, res, base);
    k >>= 1n;
    if (k > 0n) base = addPoints(E, base, base);
  }
  return res;
}

export function pointOrder(E, P, maxOrder = 16) {
  if (P.inf) return 1;
  let cur = P;
  for (let m = 1; m <= maxOrder; m++) {
    if (cur.inf) return m;
    cur = addPoints(E, cur, P);
  }
  return Infinity;
}

function modPowBig(base, exp, mod) {
  let r = 1n;
  base = ((base % mod) + mod) % mod;
  while (exp > 0n) {
    if (exp & 1n) r = (r * base) % mod;
    base = (base * base) % mod;
    exp >>= 1n;
  }
  return r;
}

export function isProbablePrimeBig(n) {
  n = BigInt(n);
  if (n < 2n) return false;
  const small = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n];
  for (const p of small) {
    if (n === p) return true;
    if (n % p === 0n) return false;
  }
  let d = n - 1n;
  let s = 0;
  while ((d & 1n) === 0n) { d >>= 1n; s++; }
  for (const a of small) {
    if (a >= n) continue;
    let x = modPowBig(a, d, n);
    if (x === 1n || x === n - 1n) continue;
    let witness = true;
    for (let r = 1; r < s; r++) {
      x = (x * x) % n;
      if (x === n - 1n) { witness = false; break; }
    }
    if (witness) return false;
  }
  return true;
}

function pollardRhoBig(n) {
  if (n % 2n === 0n) return 2n;
  for (let c = 1n; c < 100n; c++) {
    let x = 2n, y = 2n, d = 1n;
    const f = (v) => (v * v + c) % n;
    while (d === 1n) {
      x = f(x);
      y = f(f(y));
      d = gcdBig(x > y ? x - y : y - x, n);
    }
    if (d !== n) return d;
  }
  return n;
}

export function factorizeBig(n) {
  n = absBig(BigInt(n));
  const factors = new Map();
  if (n <= 1n) return factors;
  // Trial division for small primes up to 1000
  const smallStep = (p) => {
    while (n % p === 0n) {
      factors.set(p, (factors.get(p) || 0) + 1);
      n /= p;
    }
  };
  smallStep(2n);
  for (let d = 3n; d <= 1000n && d * d <= n; d += 2n) smallStep(d);
  const stack = n > 1n ? [n] : [];
  while (stack.length > 0) {
    const m = stack.pop();
    if (m <= 1n) continue;
    if (isProbablePrimeBig(m)) {
      factors.set(m, (factors.get(m) || 0) + 1);
      continue;
    }
    const d = pollardRhoBig(m);
    if (d === m) {
      factors.set(m, (factors.get(m) || 0) + 1);
    } else {
      stack.push(d, m / d);
    }
  }
  return new Map([...factors.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)));
}

export function valuationBig(n, p) {
  n = absBig(BigInt(n));
  p = BigInt(p);
  if (n === 0n) return Infinity;
  let v = 0;
  while (n % p === 0n) {
    n /= p;
    v++;
  }
  return v;
}

export function intSqrtBig(n) {
  n = BigInt(n);
  if (n < 0n) return null;
  if (n < 2n) return n;
  let x = 1n << BigInt((n.toString(2).length + 1) >> 1);
  while (true) {
    const y = (x + n / x) >> 1n;
    if (y >= x) return x;
    x = y;
  }
}

export function isPerfectSquareBig(n) {
  if (n < 0n) return null;
  const r = intSqrtBig(n);
  return r * r === n ? r : null;
}

// Fast exact #E(F_p) for odd good prime p (used for good-prime torsion injection bound)
function countPointsModSmallPrime(ainvs, p) {
  const bp = BigInt(p);
  const a1 = Number(((BigInt(ainvs[0]) % bp) + bp) % bp);
  const a2 = Number(((BigInt(ainvs[1]) % bp) + bp) % bp);
  const a3 = Number(((BigInt(ainvs[2]) % bp) + bp) % bp);
  const a4 = Number(((BigInt(ainvs[3]) % bp) + bp) % bp);
  const a6 = Number(((BigInt(ainvs[4]) % bp) + bp) % bp);
  let pts = 1;
  for (let x = 0; x < p; x++) {
    const rhs = (x * x * x + a2 * x * x + a4 * x + a6) % p;
    for (let y = 0; y < p; y++) {
      const lhs = (y * y + a1 * x * y + a3 * y) % p;
      if (lhs === rhs) pts++;
    }
  }
  return pts;
}

// Torsion subgroup via Good-Prime Reduction Injection + Nagell-Lutz on scaled integral model.
export function computeTorsionSubgroup(E) {
  const inv = curveInvariants(E.ainvs);
  const { a1, a3, b2, b4, b6, delta } = inv;

  // By Lutz-Nagell / good-reduction injectivity, E(Q)_tors injects into E(F_p) for every odd good prime p >= 3.
  let torsBound = 0;
  const probePrimes = [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
  for (const p of probePrimes) {
    if (delta % BigInt(p) === 0n) continue;
    const np = countPointsModSmallPrime(E.ainvs, p);
    torsBound = torsBound === 0 ? np : Number(gcdBig(BigInt(torsBound), BigInt(np)));
    if (torsBound === 1) {
      return { order: 1, structure: "Z/1Z", points: [O_INF], orderCounts: { 1: 1 } };
    }
  }

  const A2 = b2;
  const A4 = 8n * b4;
  const A6 = 16n * b6;
  const discScaled = absBig(256n * delta);

  // Enumerate all positive integer divisors d of sqrt-part of discScaled (so d^2 | discScaled)
  const fac = factorizeBig(discScaled);
  const primePowers = [];
  for (const [p, e] of fac.entries()) {
    const maxK = Math.floor(e / 2);
    const list = [];
    let cur = 1n;
    for (let k = 0; k <= maxK; k++) {
      list.push(cur);
      cur *= p;
    }
    primePowers.push(list);
  }
  let vCandidates = [0n];
  let posDivs = [1n];
  for (const pp of primePowers) {
    const next = [];
    for (const a of posDivs) for (const b of pp) next.push(a * b);
    posDivs = next;
  }
  for (const d of posDivs) vCandidates.push(d);

  // Solve U^3 + A2 U^2 + A4 U + (A6 - V^2) = 0 for integer roots U
  const seen = new Map();
  const points = [O_INF];
  seen.set("INF", O_INF);

  function integerCubicRoots(c2, c1, c0) {
    const roots = [];
    if (c0 === 0n) {
      roots.push(0n);
      // U^2 + c2 U + c1 = 0
      const D = c2 * c2 - 4n * c1;
      const s = isPerfectSquareBig(D);
      if (s !== null) {
        if ((-c2 + s) % 2n === 0n) roots.push((-c2 + s) / 2n);
        if (s !== 0n && (-c2 - s) % 2n === 0n) roots.push((-c2 - s) / 2n);
      }
      return roots;
    }
    // Bound roots using Cauchy bound & Newton/bisection over real roots via Float64 + exact check
    const fc2 = Number(c2), fc1 = Number(c1), fc0 = Number(c0);
    // Find real roots numerically then check nearby BigInts (exact verification!)
    const f = (u) => ((u + fc2) * u + fc1) * u + fc0;
    const fp = (u) => (3 * u + 2 * fc2) * u + fc1;
    // Critical points of cubic
    const discP = 4 * fc2 * fc2 - 12 * fc1;
    const bound = 1 + Math.max(Math.abs(fc2), Math.abs(fc1), Math.abs(fc0));
    const maxR = Math.min(bound, Math.cbrt(Math.abs(fc0)) + Math.abs(fc2) + Math.sqrt(Math.abs(fc1)) + 10);
    const intervals = [];
    const pts = [-maxR];
    if (discP >= 0) {
      const r1 = (-2 * fc2 - Math.sqrt(discP)) / 6;
      const r2 = (-2 * fc2 + Math.sqrt(discP)) / 6;
      if (r1 > -maxR && r1 < maxR) pts.push(r1);
      if (r2 > -maxR && r2 < maxR) pts.push(r2);
    }
    pts.push(maxR);
    pts.sort((a, b) => a - b);
    for (let i = 0; i < pts.length - 1; i++) {
      let lo = pts[i], hi = pts[i + 1];
      let flo = f(lo), fhi = f(hi);
      if (flo === 0) intervals.push(lo);
      if (fhi === 0) intervals.push(hi);
      if ((flo < 0 && fhi > 0) || (flo > 0 && fhi < 0)) {
        for (let it = 0; it < 90; it++) {
          const mid = 0.5 * (lo + hi);
          const fm = f(mid);
          if ((flo < 0 && fm < 0) || (flo > 0 && fm > 0)) { lo = mid; flo = fm; }
          else { hi = mid; fhi = fm; }
        }
        intervals.push(0.5 * (lo + hi));
      }
    }
    for (const approx of intervals) {
      if (!Number.isFinite(approx)) continue;
      const center = BigInt(Math.round(approx));
      for (let off = -3n; off <= 3n; off++) {
        const u = center + off;
        if (u * u * u + c2 * u * u + c1 * u + c0 === 0n) {
          if (!roots.includes(u)) roots.push(u);
        }
      }
    }
    return roots;
  }

  for (const V of vCandidates) {
    const c0 = A6 - V * V;
    const uRoots = integerCubicRoots(A2, A4, c0);
    for (const U of uRoots) {
      for (const sV of V === 0n ? [0n] : [V, -V]) {
        const x = qMake(U, 4n);
        // sV = 4(2y + a1 x + a3) = 8y + a1 U + 4 a3 => y = (sV - a1 U - 4 a3) / 8
        const y = qMake(sV - a1 * U - 4n * a3, 8n);
        const P = { inf: false, x, y };
        if (!isOnCurve(E, P)) continue;
        const ord = pointOrder(E, P, 12);
        if (Number.isFinite(ord)) {
          const key = `${P.x.n}/${P.x.d},${P.y.n}/${P.y.d}`;
          if (!seen.has(key)) {
            seen.set(key, P);
            points.push(P);
          }
        }
      }
    }
  }

  // Classify Mazur torsion group structure
  const order = points.length;
  const orderCounts = {};
  for (const P of points) {
    const o = pointOrder(E, P, 12);
    orderCounts[o] = (orderCounts[o] || 0) + 1;
  }
  const has3Order2 = (orderCounts[2] || 0) === 3;
  const structure = has3Order2 ? `Z/2Z x Z/${order / 2}Z` : `Z/${order}Z`;
  return { order, structure, points, orderCounts };
}

// Local Tate's Algorithm (exact for all primes p, including p=2,3 via Cremona/Silverman)
function modPos(a, m) {
  const r = a % m;
  return r < 0n ? r + m : r;
}

function legendreBig(a, p) {
  a = modPos(a, p);
  if (a === 0n) return 0;
  let r = 1n, base = a, exp = (p - 1n) >> 1n;
  while (exp > 0n) {
    if (exp & 1n) r = (r * base) % p;
    base = (base * base) % p;
    exp >>= 1n;
  }
  return r === 1n ? 1 : -1;
}

function shiftCurve(ainvs, r, s, t) {
  const [a1, a2, a3, a4, a6] = ainvs;
  const A1 = a1 + 2n * s;
  const A2 = a2 - s * a1 + 3n * r - s * s;
  const A3 = a3 + r * a1 + 2n * t;
  const A4 = a4 - s * a3 + 2n * r * a2 - (t + r * s) * a1 + 3n * r * r - 2n * s * t;
  const A6 = a6 + r * a4 + r * r * a2 + r * r * r - t * a3 - t * t - r * t * a1;
  return [A1, A2, A3, A4, A6];
}

function countPolyRootsModP(coeffs, p) {
  // coeffs = [c_d, ..., c_0] for c_d x^d + ... + c_0
  const roots = [];
  for (let x = 0n; x < p; x++) {
    let val = 0n;
    for (const c of coeffs) val = (val * x + c) % p;
    if (modPos(val, p) === 0n) roots.push(x);
  }
  return roots;
}

export function tateAlgorithmLocal(ainvsIn, p) {
  p = BigInt(p);
  let ainvs = ainvsIn.map(BigInt);
  let inv = curveInvariants(ainvs);
  let vDelta = valuationBig(inv.delta, p);
  if (vDelta === 0) {
    return { p: Number(p), kodaira: "I0", fp: 0, cp: 1, reduction: "good" };
  }

  const vC4Initial = valuationBig(inv.c4, p);
  // Fast O(log p) exact multiplicative reduction theorem for all primes p >= 5:
  // Over F_p (p >= 5), short model Y^2 = X^3 - 27 c4 X - 54 c6 has node at X0 = -3 c6 / c4;
  // tangent slopes satisfy (Y/u)^2 = 3 X0 = -9 c6 / c4, which splits iff (-c6 | p) = +1.
  if (vC4Initial === 0 && p >= 5n) {
    const split = legendreBig(-inv.c6, p) === 1;
    const cp = split ? vDelta : (vDelta % 2 === 0 ? 2 : 1);
    return {
      p: Number(p),
      kodaira: `I${vDelta}`,
      fp: 1,
      cp,
      reduction: split ? "split_multiplicative" : "nonsplit_multiplicative",
      apBad: split ? 1 : -1,
    };
  }

  // Find singular point mod p:
  // For p >= 5 with v_p(c4) >= 1 (additive), unique singular point in short model is X=0, Y=0:
  // r0 = -b2 / 12 (mod p), t0 = -(a1*r0 + a3) / 2 (mod p).
  // For p in {2, 3}, exhaustive search over F_p^2 takes at most 9 iterations.
  let r0 = 0n, t0 = 0n;
  if (p >= 5n) {
    const inv12 = modPowBig(12n, p - 2n, p);
    const inv2 = modPowBig(2n, p - 2n, p);
    r0 = modPos(-inv.b2 * inv12, p);
    t0 = modPos(-(ainvs[0] * r0 + ainvs[2]) * inv2, p);
  } else {
    let foundSing = false;
    for (let x = 0n; x < p && !foundSing; x++) {
      for (let y = 0n; y < p && !foundSing; y++) {
        const f = modPos(y * y + ainvs[0] * x * y + ainvs[2] * y - (x * x * x + ainvs[1] * x * x + ainvs[3] * x + ainvs[4]), p);
        const fy = modPos(2n * y + ainvs[0] * x + ainvs[2], p);
        const fx = modPos(3n * x * x + 2n * ainvs[1] * x + ainvs[3] - ainvs[0] * y, p);
        if (f === 0n && fx === 0n && fy === 0n) {
          r0 = x; t0 = y; foundSing = true;
        }
      }
    }
  }
  ainvs = shiftCurve(ainvs, r0, 0n, t0);
  inv = curveInvariants(ainvs);
  let [a1, a2, a3, a4, a6] = ainvs;
  const vC4 = valuationBig(inv.c4, p);

  // Multiplicative reduction for p in {2, 3}
  if (vC4 === 0) {
    const tangentRoots = countPolyRootsModP([1n, a1, -a2], p);
    const split = tangentRoots.length === 2;
    const cp = split ? vDelta : (vDelta % 2 === 0 ? 2 : 1);
    return {
      p: Number(p),
      kodaira: `I${vDelta}`,
      fp: 1,
      cp,
      reduction: split ? "split_multiplicative" : "nonsplit_multiplicative",
      apBad: split ? 1 : -1,
    };
  }

  // Additive reduction (v(c4) >= 1)
  // Step 3: if p^2 does not divide a6 -> Type II, fp = vDelta, cp = 1
  if (valuationBig(a6, p) < 2) {
    return { p: Number(p), kodaira: "II", fp: vDelta, cp: 1, reduction: "additive", apBad: 0 };
  }
  // Step 4: if p^3 does not divide b8 -> Type III, fp = vDelta - 1, cp = 2
  if (valuationBig(inv.b8, p) < 3) {
    return { p: Number(p), kodaira: "III", fp: vDelta - 1, cp: 2, reduction: "additive", apBad: 0 };
  }
  // Step 5: if p^3 does not divide b6 -> Type IV, fp = vDelta - 2, cp = 3 if T^2 + (a3/p) T - (a6/p^2) splits else 1
  if (valuationBig(inv.b6, p) < 3) {
    const roots = countPolyRootsModP([1n, a3 / p, -(a6 / (p * p))], p);
    const cp = roots.length >= 2 ? 3 : 1;
    return { p: Number(p), kodaira: "IV", fp: vDelta - 2, cp, reduction: "additive", apBad: 0 };
  }

  // Step 6: Adjust (s, t) so p | a1, p | a2, p^2 | a3, p^2 | a4, p^3 | a6
  // Find s0, t0 mod p such that a1+2s=0, a2-a1*s-s^2=0 mod p -> actually solve T^2 + a1 T - a2 = 0 (double root)
  const sRoots = countPolyRootsModP([1n, a1, -a2], p);
  const s0 = sRoots.length > 0 ? sRoots[0] : 0n;
  ainvs = shiftCurve(ainvs, 0n, s0, 0n);
  [a1, a2, a3, a4, a6] = ainvs;
  // Now p^2 | a6, p | a3 -> double root of T^2 + (a3/p) T - (a6/p^2) = 0 mod p
  const tRoots = countPolyRootsModP([1n, a3 / p, -(a6 / (p * p))], p);
  const t1 = tRoots.length > 0 ? tRoots[0] * p : 0n;
  ainvs = shiftCurve(ainvs, 0n, 0n, t1);
  [a1, a2, a3, a4, a6] = ainvs;
  inv = curveInvariants(ainvs);

  // Cubic P(T) = T^3 + (a2/p) T^2 + (a4/p^2) T + (a6/p^3) mod p
  const P2 = modPos(a2 / p, p);
  const P1 = modPos(a4 / (p * p), p);
  const P0 = modPos(a6 / (p * p * p), p);
  const cubicRoots = countPolyRootsModP([1n, P2, P1, P0], p);

  // Compute root multiplicities of cubic mod p
  function cubicMultiplicityInfo(c2, c1, c0, p) {
    const mults = [];
    for (let r = 0n; r < p; r++) {
      const v0 = modPos(((r + c2) * r + c1) * r + c0, p);
      if (v0 !== 0n) continue;
      const v1 = modPos((3n * r + 2n * c2) * r + c1, p);
      const v2 = modPos(3n * r + c2, p);
      if (v1 !== 0n) mults.push({ r, m: 1 });
      else if (v2 !== 0n) mults.push({ r, m: 2 });
      else mults.push({ r, m: 3 });
    }
    return mults;
  }
  const mInfo = cubicMultiplicityInfo(P2, P1, P0, p);
  const maxMult = mInfo.reduce((mx, o) => Math.max(mx, o.m), 0);
  // Check if cubic has distinct roots in F_p-bar via discriminant of monic cubic
  const discP = modPos(P2 * P2 * P1 * P1 - 4n * P1 * P1 * P1 - 4n * P2 * P2 * P2 * P0 - 27n * P0 * P0 + 18n * P2 * P1 * P0, p);
  if (discP !== 0n) {
    // Type I0*: fp = vDelta - 4, cp = 1 + #(roots in F_p)
    return { p: Number(p), kodaira: "I0*", fp: vDelta - 4, cp: 1 + cubicRoots.length, reduction: "additive", apBad: 0 };
  }

  // Step 7: Double root (maxMult === 2) -> Type I_nu*
  if (maxMult === 2) {
    const dbl = mInfo.find(o => o.m === 2).r;
    ainvs = shiftCurve(ainvs, dbl * p, 0n, 0n);
    [a1, a2, a3, a4, a6] = ainvs;
    let m = 1;
    while (true) {
      const pm1 = p ** BigInt(m + 1);
      const pm2 = p ** BigInt(m + 2);
      const pm21 = p ** BigInt(2 * m + 1);
      const pm22 = p ** BigInt(2 * m + 2);
      // Quadratic Y^2 + (a3/p^{m+1}) Y - (a6/p^{2m+2}) = 0 mod p
      const q1 = modPos(a3 / pm1, p);
      const q0 = modPos(-(a6 / pm22), p);
      const discQ = modPos(q1 * q1 - 4n * q0, p);
      if (discQ !== 0n) {
        const rootsQ = countPolyRootsModP([1n, q1, q0], p);
        const nu = 2 * m - 1;
        return { p: Number(p), kodaira: `I${nu}*`, fp: vDelta - 4 - nu, cp: rootsQ.length >= 2 ? 4 : 2, reduction: "additive", apBad: 0 };
      }
      const rootQ = countPolyRootsModP([1n, q1, q0], p)[0] || 0n;
      ainvs = shiftCurve(ainvs, 0n, 0n, rootQ * pm1);
      [a1, a2, a3, a4, a6] = ainvs;

      // Quadratic (a2/p) X^2 + (a4/p^{m+2}) X + (a6/p^{2m+3}) = 0 mod p
      const pm23 = p ** BigInt(2 * m + 3);
      const cA = modPos(a2 / p, p);
      const cB = modPos(a4 / pm2, p);
      const cC = modPos(a6 / pm23, p);
      const discX = modPos(cB * cB - 4n * cA * cC, p);
      if (discX !== 0n) {
        const rootsX = countPolyRootsModP([cA, cB, cC], p);
        const nu = 2 * m;
        return { p: Number(p), kodaira: `I${nu}*`, fp: vDelta - 4 - nu, cp: rootsX.length >= 2 ? 4 : 2, reduction: "additive", apBad: 0 };
      }
      const rootX = countPolyRootsModP([cA, cB, cC], p)[0] || 0n;
      ainvs = shiftCurve(ainvs, rootX * pm1, 0n, 0n);
      [a1, a2, a3, a4, a6] = ainvs;
      m++;
      if (m > 20) break;
    }
  }

  // Step 8: Triple root -> shift to 0
  const trp = mInfo.find(o => o.m === 3)?.r || 0n;
  ainvs = shiftCurve(ainvs, trp * p, 0n, 0n);
  [a1, a2, a3, a4, a6] = ainvs;
  const p2 = p * p, p3 = p2 * p, p4 = p3 * p, p5 = p4 * p;
  const q1 = modPos(a3 / p2, p);
  const q0 = modPos(-(a6 / p4), p);
  const disc8 = modPos(q1 * q1 - 4n * q0, p);
  if (disc8 !== 0n) {
    const roots8 = countPolyRootsModP([1n, q1, q0], p);
    return { p: Number(p), kodaira: "IV*", fp: vDelta - 6, cp: roots8.length >= 2 ? 3 : 1, reduction: "additive", apBad: 0 };
  }
  const root8 = countPolyRootsModP([1n, q1, q0], p)[0] || 0n;
  ainvs = shiftCurve(ainvs, 0n, 0n, root8 * p2);
  [a1, a2, a3, a4, a6] = ainvs;

  // Step 9: III*
  if (valuationBig(a4, p) < 4) {
    return { p: Number(p), kodaira: "III*", fp: vDelta - 7, cp: 2, reduction: "additive", apBad: 0 };
  }
  // Step 10: II*
  if (valuationBig(a6, p) < 6) {
    return { p: Number(p), kodaira: "II*", fp: vDelta - 8, cp: 1, reduction: "additive", apBad: 0 };
  }
  // Non-minimal model: rescale by p and recurse!
  const rescaled = [a1 / p, a2 / p2, a3 / p3, a4 / p4, a6 / (p3 * p3)];
  return tateAlgorithmLocal(rescaled, p);
}

export function analyzeCurve(curve) {
  const inv = curveInvariants(curve.ainvs);
  const fac = factorizeBig(inv.delta);
  const localData = [];
  let conductor = 1n;
  let tamagawaProduct = 1;
  const badAp = new Map();
  for (const [p] of fac.entries()) {
    const loc = tateAlgorithmLocal(curve.ainvs, p);
    localData.push(loc);
    conductor *= p ** BigInt(loc.fp);
    tamagawaProduct *= loc.cp;
    badAp.set(loc.p, loc.apBad ?? 0);
  }
  const torsion = computeTorsionSubgroup(curve);
  return {
    label: curve.label,
    ainvs: curve.ainvs,
    invariants: inv,
    conductor: Number(conductor),
    tamagawaProduct,
    localData,
    badAp,
    torsionOrder: torsion.order,
    torsionStructure: torsion.structure,
    torsionPoints: torsion.points,
  };
}

// Canonical LMFDB / Cremona Benchmark Elliptic Curves spanning Ranks 0, 1, 2, 3 and |Sha| = 1, 4, 9, 16, 25
export const CANONICAL_CURVES = {
  // Rank 0, trivial Sha = 1
  "11a1":   { label: "11a1",   ainvs: [0, -1, 1, -10, -20],   expectedN: 11,   expectedRank: 0, expectedSha: 1,  rootNumber: +1, gens: [] },
  "14a1":   { label: "14a1",   ainvs: [1, 0, 1, 4, -6],       expectedN: 14,   expectedRank: 0, expectedSha: 1,  rootNumber: +1, gens: [] },
  "15a1":   { label: "15a1",   ainvs: [1, 1, 1, -10, -10],    expectedN: 15,   expectedRank: 0, expectedSha: 1,  rootNumber: +1, gens: [] },
  "32a1":   { label: "32a1",   ainvs: [0, 0, 0, -1, 0],       expectedN: 32,   expectedRank: 0, expectedSha: 1,  rootNumber: +1, gens: [], cm: true },
  "37b1":   { label: "37b1",   ainvs: [0, 1, 1, -23, -50],    expectedN: 37,   expectedRank: 0, expectedSha: 1,  rootNumber: +1, gens: [] },

  // Rank 0, NON-TRIVIAL perfect-square Sha = 4, 9, 25!
  "571a1":  { label: "571a1",  ainvs: [0, -1, 1, -929, -10595], expectedN: 571,  expectedRank: 0, expectedSha: 4,  rootNumber: +1, gens: [] },
  "681b1":  { label: "681b1",  ainvs: [1, 1, 0, -1154, -15345], expectedN: 681,  expectedRank: 0, expectedSha: 9,  rootNumber: +1, gens: [] },
  "960d1":  { label: "960d1",  ainvs: [0, -1, 0, -900, -10098], expectedN: 960,  expectedRank: 0, expectedSha: 4,  rootNumber: +1, gens: [] },
  "1058d1": { label: "1058d1", ainvs: [1, -1, 0, -332311, -73733731], expectedN: 1058, expectedRank: 0, expectedSha: 25, rootNumber: +1, gens: [] },

  // Rank 1, trivial Sha = 1
  "37a1":   { label: "37a1",   ainvs: [0, 0, 1, -1, 0],       expectedN: 37,   expectedRank: 1, expectedSha: 1,  rootNumber: -1, gens: [[0, 0]] },
  "43a1":   { label: "43a1",   ainvs: [0, 1, 1, 0, 0],        expectedN: 43,   expectedRank: 1, expectedSha: 1,  rootNumber: -1, gens: [[0, 0]] },
  "53a1":   { label: "53a1",   ainvs: [1, -1, 1, 0, 0],       expectedN: 53,   expectedRank: 1, expectedSha: 1,  rootNumber: -1, gens: [[0, 0]] },
  "61a1":   { label: "61a1",   ainvs: [1, 0, 0, -2, 1],       expectedN: 61,   expectedRank: 1, expectedSha: 1,  rootNumber: -1, gens: [[1, 0]] },
  "79a1":   { label: "79a1",   ainvs: [1, 1, 1, -2, 0],       expectedN: 79,   expectedRank: 1, expectedSha: 1,  rootNumber: -1, gens: [[0, 0]] },
  "83a1":   { label: "83a1",   ainvs: [1, 1, 1, 1, 0],        expectedN: 83,   expectedRank: 1, expectedSha: 1,  rootNumber: -1, gens: [[0, 0]] },
  "89a1":   { label: "89a1",   ainvs: [1, 1, 1, -1, 0],       expectedN: 89,   expectedRank: 1, expectedSha: 1,  rootNumber: -1, gens: [[0, 0]] },
  "91b1":   { label: "91b1",   ainvs: [0, 1, 1, -7, 5],       expectedN: 91,   expectedRank: 1, expectedSha: 1,  rootNumber: -1, gens: [[-1, 3]] },

  // Rank 2, smallest conductors!
  "389a1":  { label: "389a1",  ainvs: [0, 1, 1, -2, 0],       expectedN: 389,  expectedRank: 2, expectedSha: 1,  rootNumber: +1, gens: [[0, 0], [-1, 1]] },
  "433a1":  { label: "433a1",  ainvs: [1, 0, 0, 0, 1],        expectedN: 433,  expectedRank: 2, expectedSha: 1,  rootNumber: +1, gens: [[0, 1], [-1, 1]] },
  "446d1":  { label: "446d1",  ainvs: [1, -1, 0, -4, 4],      expectedN: 446,  expectedRank: 2, expectedSha: 1,  rootNumber: +1, gens: [[-2, 2], [1, 0]] },
  "563a1":  { label: "563a1",  ainvs: [1, 1, 1, -15, 16],     expectedN: 563,  expectedRank: 2, expectedSha: 1,  rootNumber: +1, gens: [[2, -1], [5, 7]] },

  // Rank 3, smallest conductor in existence!
  "5077a1": { label: "5077a1", ainvs: [0, 0, 1, -7, 6],       expectedN: 5077, expectedRank: 3, expectedSha: 1,  rootNumber: -1, gens: [[0, 2], [1, 0], [2, 0]] },
};
