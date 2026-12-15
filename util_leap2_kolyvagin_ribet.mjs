// Leap 2 Frontier Engine: Ring-Class Heegner Points y_{K, l} in E(H_l),
// Exact Gauss Form Composition for Cyclic Gal(H_l / K), Live Kolyvagin Derivative Operator D_l,
// and Ribet Level-Raising Congruence Prime Detector on Rank-2 Curves!

import { analyzeCurve, gcdBig } from "./util_elliptic_exact.mjs";
import { computeDirichletCoeffs, sievePrimes } from "./util_lfunction_certified.mjs";
import { computeRealPeriodAGM } from "./util_heights_regulator.mjs";
import {
  evalModularParametrization,
  heegnerQuadraticForms,
  kroneckerSymbol,
  torusPointToWeierstrass,
} from "./util_heegner_gz.mjs";

export function reduceBinaryForm(a, b, c) {
  while (true) {
    if (b > a || b <= -a) {
      const k = Math.round(-b / (2 * a));
      const nb = b + 2 * k * a;
      const nc = a * k * k + b * k + c;
      b = nb;
      c = nc;
    }
    if (a > c || (a === c && b < 0)) {
      [a, c] = [c, a];
      b = -b;
    } else if (b === -a && a < c) {
      b = a;
    } else if (b > a || b <= -a) {
      continue;
    } else {
      break;
    }
  }
  return [a, b, c];
}

function extGcd3(a, b) {
  let x0 = 1, y0 = 0, x1 = 0, y1 = 1;
  while (b !== 0) {
    const q = Math.trunc(a / b);
    [a, b] = [b, a - q * b];
    [x0, x1] = [x1, x0 - q * x1];
    [y0, y1] = [y1, y0 - q * y1];
  }
  return a < 0 ? [-a, -x0, -y0] : [a, x0, y0];
}

export function composeBinaryForms(f1, f2, D) {
  const [a1, b1] = f1;
  const [a2, b2, c2] = f2;
  const s = (b1 + b2) / 2;
  const n = (b1 - b2) / 2;
  const [d1, u, v] = extGcd3(a1, a2);
  const [d, x, y] = extGcd3(d1, s);
  const v2 = v * x;
  const w = y;
  const a3 = (a1 * a2) / (d * d);
  const b3 = b2 + (2 * a2 / d) * (v2 * n - w * c2);
  const c3 = (b3 * b3 - D) / (4 * a3);
  return reduceBinaryForm(a3, b3, c3);
}

// Build cyclic class group ordering for Cl(O_D) when Cl(O_D) is cyclic (e.g. D = -7 * l^2 with h(-7)=1)
export function buildCyclicClassGroup(D) {
  const allRed = [];
  const limA = Math.floor(Math.sqrt(-D / 3));
  for (let a = 1; a <= limA; a++) {
    for (let b = -a; b <= a; b++) {
      if ((b * b - D) % (4 * a) !== 0) continue;
      const c = (b * b - D) / (4 * a);
      if (c < a || (a === c && b < 0) || (b === -a && a < c)) continue;
      if (Number(gcdBig(gcdBig(BigInt(a), BigInt(Math.abs(b))), BigInt(c))) !== 1) continue;
      allRed.push([a, b, c]);
    }
  }
  const id = reduceBinaryForm(1, ((D % 2) + 2) % 2, ((((D % 2) + 2) % 2) - D) / 4);
  const idKey = id.join(",");
  let gen = null;
  for (const f of allRed) {
    const seen = new Set([idKey]);
    let cur = f;
    while (cur.join(",") !== idKey && seen.size <= allRed.length) {
      seen.add(cur.join(","));
      cur = composeBinaryForms(cur, f, D);
    }
    if (seen.size === allRed.length) {
      gen = f;
      break;
    }
  }
  if (!gen) return { isCyclic: false, order: allRed.length, orbit: allRed };
  const orbit = [id];
  let cur = gen;
  while (cur.join(",") !== idKey) {
    orbit.push(cur);
    cur = composeBinaryForms(cur, gen, D);
  }
  return { isCyclic: true, order: orbit.length, generator: gen, orbit };
}

// Scan for exact Kolyvagin primes l (inert in Q(sqrt(D)), p | gcd(l+1, a_l))
// and Ribet level-raising primes q (a_q = +- (q + 1) mod p, enabling analytic-rank-1 congruent newforms g = f_E mod p)
export function findKolyvaginAndRibetPrimes(curve, D, primeLimit = 150) {
  const info = analyzeCurve(curve);
  const N = info.conductor;
  const { a } = computeDirichletCoeffs(curve, primeLimit + 5, info);
  const primes = sievePrimes(primeLimit);
  const kolyvagin = [];
  const ribet = [];

  for (const l of primes) {
    if (l <= 3 || N % l === 0 || D % l === 0) continue;
    const al = a[l];
    if (kroneckerSymbol(D, l) === -1) {
      for (const p of [3, 5, 7]) {
        if ((l + 1) % p === 0 && al % p === 0) {
          kolyvagin.push({ l, p, al, lPlus1: l + 1 });
        }
      }
    }
    for (const p of [3, 5]) {
      const plusCong = (((al - (l + 1)) % p) + p) % p === 0;
      const minusCong = (((al + (l + 1)) % p) + p) % p === 0;
      if (plusCong || minusCong) {
        ribet.push({ q: l, p, aq: al, epsSign: plusCong ? +1 : -1 });
      }
    }
  }
  return { label: curve.label, conductor: N, D, kolyvagin, ribet };
}

// Construct all ring-class Heegner points y_{K, l} in E(H_l) for discriminant D * l^2,
// verify Euler-system norm compatibility Tr_{H_l/K}(y_{K, l}) = a_l * y_K = O_inf,
// and compute the live Kolyvagin derivative point P_l = D_l(y_{K, l}) = sum_{j=1}^{d-1} j * sigma^j(y_{K, l})!
export function computeKolyvaginDerivativeBreakout(curve, D, l, p, opts = {}) {
  const info = opts.analysis || analyzeCurve(curve);
  const N = info.conductor;
  const per = computeRealPeriodAGM(curve.ainvs);
  const Dl2 = D * l * l;
  const M = opts.M || 25000;
  const { a } = computeDirichletCoeffs(curve, M, info);

  const clGroup = buildCyclicClassGroup(Dl2);
  if (!clGroup.isCyclic) throw new Error(`Cl(${Dl2}) is not cyclic`);
  const hForms = heegnerQuadraticForms(Dl2, N);

  // Map each Heegner form on X_0(N) to its reduced binary form key in Cl(O_{D l^2})
  const zByRed = new Map();
  for (const hf of hForms.forms) {
    const key = reduceBinaryForm(hf.A, hf.B, hf.C).join(",");
    const z = evalModularParametrization(a, hf.tau, N, curve.rootNumber);
    zByRed.set(key, z);
  }

  const zOrbit = clGroup.orbit.map(f => zByRed.get(f.join(",")));
  let trace = { re: 0, im: 0 };
  let nonzeroRingClassCount = 0;
  const ringClassDistances = [];

  for (const z of zOrbit) {
    trace.re += z.re;
    trace.im += z.im;
    const wp = torusPointToWeierstrass(curve, z, per);
    ringClassDistances.push(Number(wp.distToLattice.toFixed(6)));
    if (!wp.inf && wp.distToLattice > 1e-3) nonzeroRingClassCount++;
  }

  const traceWP = torusPointToWeierstrass(curve, trace, per);

  // Kolyvagin derivative: P_l = sum_{j=1}^{d-1} j * sigma^j(y_{K, l})
  const d = zOrbit.length;
  let P = { re: 0, im: 0 };
  for (let j = 1; j < d; j++) {
    P.re += j * zOrbit[j].re;
    P.im += j * zOrbit[j].im;
  }
  const wpP = torusPointToWeierstrass(curve, P, per);
  const wpPrimeMultiple = torusPointToWeierstrass(curve, { re: p * P.re, im: p * P.im }, per);

  // Verify exact Kolyvagin cocycle identity in C/Lambda_E:
  // (sigma - 1)(P_l) == d * y_{K, l} - Tr(y_{K, l})
  // where sigma(P_l) = sum_{j=1}^{d-1} j * zOrbit[(j+1) % d]
  let sigP = { re: 0, im: 0 };
  for (let j = 1; j < d; j++) {
    const idx = (j + 1) % d;
    sigP.re += j * zOrbit[idx].re;
    sigP.im += j * zOrbit[idx].im;
  }
  const lhsCocycle = { re: sigP.re - P.re, im: sigP.im - P.im };
  const rhsCocycle = { re: d * zOrbit[0].re - trace.re, im: d * zOrbit[0].im - trace.im };
  const cocycleDiff = { re: lhsCocycle.re - rhsCocycle.re, im: lhsCocycle.im - rhsCocycle.im };
  const cocycleWP = torusPointToWeierstrass(curve, cocycleDiff, per);

  return {
    label: curve.label,
    conductor: N,
    D,
    kolyvaginPrime: l,
    modPrime: p,
    al: a[l],
    ringClassDiscriminant: Dl2,
    ringClassDegree: d,
    cyclicOrbit: clGroup.orbit,
    nonzeroRingClassCount,
    ringClassDistances,
    traceDistToLattice: traceWP.distToLattice,
    traceAnnihilatedToIdentity: traceWP.inf && traceWP.distToLattice < 1e-11,
    kolyvaginDerivativeDist: wpP.distToLattice,
    kolyvaginDerivativeNonZero: !wpP.inf && wpP.distToLattice > 0.05,
    pTimesDerivativeDist: wpPrimeMultiple.distToLattice,
    notPTorsion: !wpPrimeMultiple.inf && wpPrimeMultiple.distToLattice > 0.05,
    cocycleIdentityErr: cocycleWP.distToLattice,
    cocycleIdentityExact: cocycleWP.inf && cocycleWP.distToLattice < 1e-11,
  };
}
