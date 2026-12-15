// Leap 1 Frontier Engine: Exact Twisted Modular Symbols [a/M]_E^+ via Birch DFT,
// Mazur-Tate Augmentation Ideal Jets theta_p(E) in I^r / I^{r+1},
// and Exact Mazur-Tate-Teitelbaum p-adic L-Function L_p(E, T) mod (p, T^p) + Kato Iwasawa Lambda Pinch!

import { analyzeCurve, gcdBig } from "./util_elliptic_exact.mjs";
import { computeDirichletCoeffs, computeLAt1 } from "./util_lfunction_certified.mjs";
import { computeRealPeriodAGM } from "./util_heights_regulator.mjs";

function primitiveRootOddPrimePower(m) {
  // Compute Euler totient phi(m) for odd prime power m = p or p^2
  let tmp = m, phi = m;
  for (let p = 2; p * p <= tmp; p++) {
    if (tmp % p === 0) {
      while (tmp % p === 0) tmp /= p;
      phi = (phi / p) * (p - 1);
    }
  }
  if (tmp > 1) phi = (phi / tmp) * (tmp - 1);

  for (let g = 2; g < m; g++) {
    if (gcdBig(BigInt(g), BigInt(m)) !== 1n) continue;
    let x = 1, ok = true;
    for (let k = 1; k < phi; k++) {
      x = (x * g) % m;
      if (x === 1) { ok = false; break; }
    }
    if (ok && (x * g) % m === 1) return { g, phi };
  }
  throw new Error(`No primitive root found mod ${m}`);
}

function evalTwistedLNormalized(a, N, wE, omegaPlus, cond, primeP, chiRe, chiIm, Mmax) {
  let tauRe = 0, tauIm = 0;
  for (let r = 1; r < cond; r++) {
    if (r % primeP === 0) continue;
    const eAng = (2 * Math.PI * r) / cond;
    const cr = Math.cos(eAng), ci = Math.sin(eAng);
    tauRe += chiRe[r] * cr - chiIm[r] * ci;
    tauIm += chiRe[r] * ci + chiIm[r] * cr;
  }
  const nMod = N % cond;
  const t2Re = (tauRe * tauRe - tauIm * tauIm) / cond;
  const t2Im = (2 * tauRe * tauIm) / cond;
  const cNRe = chiRe[nMod], cNIm = chiIm[nMod];
  const wRe = wE * (cNRe * t2Re - cNIm * t2Im);
  const wIm = wE * (cNRe * t2Im + cNIm * t2Re);
  const cc = (2 * Math.PI) / (cond * Math.sqrt(N));
  let lRe = 0, lIm = 0;
  for (let n = 1; n <= Mmax; n++) {
    const an = a[n];
    if (an === 0) continue;
    const r = n % cond;
    if (r % primeP === 0) continue;
    const x = cc * n;
    if (x > 34) break;
    const wt = (an / n) * Math.exp(-x);
    const vr = chiRe[r], vi = chiIm[r];
    lRe += wt * (vr + (wRe * vr + wIm * vi));
    lIm += wt * (vi + (wIm * vr - wRe * vi));
  }
  return {
    re: (tauRe * lRe + tauIm * lIm) / omegaPlus,
    im: (tauRe * lIm - tauIm * lRe) / omegaPlus,
  };
}

// Compute exact Mazur-Tate modular element theta_p(E) in Q[G_p^+] and its augmentation jet c_0, c_1, ..., c_k in I^k / I^{k+1}
export function computeMazurTatePrime(curve, p, opts = {}) {
  const info = opts.analysis || analyzeCurve(curve);
  const N = info.conductor;
  if (N % p === 0) throw new Error(`Prime ${p} divides conductor ${N}`);
  const wE = curve.rootNumber;
  const per = computeRealPeriodAGM(curve.ainvs);
  const omegaPlus = per.omega1;

  const cc = (2 * Math.PI) / (p * Math.sqrt(N));
  const Mmax = Math.min(80000, Math.ceil(34 / cc));
  const { a } = computeDirichletCoeffs(curve, Mmax, info);
  const { g, phi } = primitiveRootOddPrimePower(p);
  const d = phi / 2;

  const dlog = new Int32Array(p);
  let pw = 1;
  for (let k = 0; k < phi; k++) { dlog[pw] = k; pw = (pw * g) % p; }

  const L0Val = curve.expectedRank === 0 ? computeLAt1(curve, { analysis: info }).L0 : 0;
  const sym0 = L0Val / omegaPlus;

  const hat = [];
  for (let m = 0; m < phi; m += 2) {
    if (m === 0) {
      hat.push({ m: 0, re: (a[p] - 2) * sym0, im: 0 });
      continue;
    }
    const chiRe = new Float64Array(p), chiIm = new Float64Array(p);
    for (let r = 1; r < p; r++) {
      const ang = (2 * Math.PI * m * dlog[r]) / phi;
      chiRe[r] = Math.cos(ang);
      chiIm[r] = Math.sin(ang);
    }
    hat.push({ m, ...evalTwistedLNormalized(a, N, wE, omegaPlus, p, p, chiRe, chiIm, Mmax) });
  }

  const seq = [];
  let maxRationalErr = 0;
  let cur = 1;
  for (let j = 0; j < d; j++) {
    let sRe = 0, sIm = 0;
    for (const h of hat) {
      const ang = (2 * Math.PI * h.m * dlog[cur]) / phi;
      sRe += Math.cos(ang) * h.re - Math.sin(ang) * h.im;
      sIm += Math.cos(ang) * h.im + Math.sin(ang) * h.re;
    }
    sRe *= 2 / phi;
    sIm *= 2 / phi;
    const scaled = sRe * info.torsionOrder;
    const err = Math.abs(scaled - Math.round(scaled));
    maxRationalErr = Math.max(maxRationalErr, err, Math.abs(sIm));
    seq.push(Math.round(scaled) / info.torsionOrder);
    cur = (cur * g) % p;
  }

  // Augmentation ideal Taylor coefficients in T = sigma_g - 1: c_k = sum_{j=k}^{d-1} C(j, k) * seq[j]
  const coeffs = [];
  for (let k = 0; k < Math.min(5, d); k++) {
    let ck = 0;
    for (let j = k; j < d; j++) {
      let bin = 1;
      for (let i = 1; i <= k; i++) bin = (bin * (j - i + 1)) / i;
      ck += bin * seq[j];
    }
    coeffs.push(Number(ck.toFixed(6)));
  }

  // Exact integer vanishing order in Z[G_p^+] modulo d = (p-1)/2 (when |tors| = 1)
  const coeffsModD = info.torsionOrder === 1
    ? coeffs.map(v => ((Math.round(v) % d) + d) % d)
    : null;
  const augmentationOrder = coeffsModD ? coeffsModD.findIndex(v => v !== 0) : null;

  return {
    label: curve.label,
    conductor: N,
    p,
    groupOrderPlus: d,
    primitiveRoot: g,
    ap: a[p],
    maxRationalErr,
    symbolsSeq: seq,
    augmentationCoeffs: coeffs,
    augmentationCoeffsModD: coeffsModD,
    augmentationOrder: augmentationOrder === -1 ? d : augmentationOrder,
  };
}

// Compute exact Mazur-Tate-Teitelbaum p-adic L-function L_p(E, T) mod (p, T^p) at level p^2
// for any odd good ordinary prime p (p not dividing N and p not dividing a_p),
// extracting live Iwasawa invariants (mu_p = 0 check, lambda_p) and Kato's Rank Pinch certificate!
export function computePadicLFunctionModP(curve, p, opts = {}) {
  const info = opts.analysis || analyzeCurve(curve);
  const N = info.conductor;
  if (N % p === 0) throw new Error(`Prime ${p} divides conductor ${N}`);
  const wE = curve.rootNumber;
  const per = computeRealPeriodAGM(curve.ainvs);
  const omegaPlus = per.omega1;

  const p2 = p * p;
  const { g: g1, phi: phi1 } = primitiveRootOddPrimePower(p);
  const { g: g2, phi: phi2 } = primitiveRootOddPrimePower(p2);
  const dlog1 = new Int32Array(p);
  let pw = 1;
  for (let k = 0; k < phi1; k++) { dlog1[pw] = k; pw = (pw * g1) % p; }
  const dlog2 = new Int32Array(p2);
  pw = 1;
  for (let k = 0; k < phi2; k++) { dlog2[pw] = k; pw = (pw * g2) % p2; }

  const c2 = (2 * Math.PI) / (p2 * Math.sqrt(N));
  const Mmax = Math.min(35000, Math.ceil(30 / c2));
  const { a } = computeDirichletCoeffs(curve, Mmax, info);
  const ap = a[p];
  const isOrdinary = ((ap % p) + p) % p !== 0;
  const isAnomalous = (((ap - 1) % p) + p) % p === 0;
  if (!isOrdinary) throw new Error(`Prime ${p} is supersingular for ${curve.label}`);

  // Level p modular symbols (for rank >= 1, [0]^+ = 0)
  const L0Val = curve.expectedRank === 0 ? computeLAt1(curve, { analysis: info }).L0 : 0;
  const sym0 = L0Val / omegaPlus;

  const hat1 = new Map();
  for (let m = 0; m < phi1; m += 2) {
    if (m === 0) {
      hat1.set(0, { re: (ap - 2) * sym0, im: 0 });
      continue;
    }
    const chiRe = new Float64Array(p), chiIm = new Float64Array(p);
    for (let r = 1; r < p; r++) {
      const ang = (2 * Math.PI * m * dlog1[r]) / phi1;
      chiRe[r] = Math.cos(ang);
      chiIm[r] = Math.sin(ang);
    }
    hat1.set(m, evalTwistedLNormalized(a, N, wE, omegaPlus, p, p, chiRe, chiIm, Mmax));
  }
  const sym1 = {};
  for (let r = 1; r < p; r++) {
    let s = 0;
    for (const [m, h] of hat1.entries()) {
      const ang = (2 * Math.PI * m * dlog1[r]) / phi1;
      s += Math.cos(ang) * h.re - Math.sin(ang) * h.im;
    }
    sym1[r] = Math.round((2 / phi1) * s);
  }

  // Level p^2 modular symbols via exact primitive Birch DFT + Hecke induction on imprimitive characters
  const hat2 = [];
  const sRel = dlog1[g2 % p];
  for (let m = 0; m < phi2; m += 2) {
    if (m === 0) {
      // sum_{a mod p^2, p not| a} [a/p^2]^+ = (a_p * (a_p - 2) - (p - 1)) * [0]^+ (= 0 for rank >= 1)
      hat2.push({ m: 0, re: (ap * (ap - 2) - (p - 1)) * sym0, im: 0 });
      continue;
    }
    if (m % p === 0) {
      const k1 = (m / p) % phi1;
      let m1 = 0;
      for (let cand = 0; cand < phi1; cand += 2) {
        if ((cand * sRel) % phi1 === k1) { m1 = cand; break; }
      }
      const h1 = hat1.get(m1);
      hat2.push({ m, re: ap * h1.re, im: ap * h1.im });
      continue;
    }
    const chiRe = new Float64Array(p2), chiIm = new Float64Array(p2);
    for (let r = 1; r < p2; r++) {
      if (r % p === 0) continue;
      const ang = (2 * Math.PI * m * dlog2[r]) / phi2;
      chiRe[r] = Math.cos(ang);
      chiIm[r] = Math.sin(ang);
    }
    hat2.push({ m, ...evalTwistedLNormalized(a, N, wE, omegaPlus, p2, p, chiRe, chiIm, Mmax) });
  }

  const sym2 = {};
  let maxIntErr = 0;
  for (let r = 1; r < p2; r++) {
    if (r % p === 0) continue;
    let sRe = 0, sIm = 0;
    for (const h of hat2) {
      const ang = (2 * Math.PI * h.m * dlog2[r]) / phi2;
      sRe += Math.cos(ang) * h.re - Math.sin(ang) * h.im;
      sIm += Math.cos(ang) * h.im + Math.sin(ang) * h.re;
    }
    sRe *= 2 / phi2;
    sIm *= 2 / phi2;
    maxIntErr = Math.max(maxIntErr, Math.abs(sRe - Math.round(sRe)), Math.abs(sIm));
    sym2[r] = Math.round(sRe);
  }

  // Verify exact Hecke distribution law: sum_{k=0}^{p-1} [(r + k*p)/p^2]^+ == a_p * [r/p]^+ - [0]^+
  let heckeDistributionExact = true;
  const sym0Int = Math.round(sym0);
  for (let r = 1; r < p; r++) {
    let s = 0;
    for (let k = 0; k < p; k++) s += sym2[r + k * p];
    if (s !== ap * sym1[r] - sym0Int) heckeDistributionExact = false;
  }

  // Hensel-lift unit root alpha of X^2 - a_p X + p = 0 mod p^2
  let alpha = ((ap % p) + p) % p;
  for (let k = 0; k < p; k++) {
    if (((alpha * alpha - ap * alpha + p) % p2 + p2) % p2 === 0) break;
    alpha = (alpha + p) % p2;
  }
  let invA = 1;
  while ((invA * alpha) % p2 !== 1) invA++;

  // Teichmuller representatives mod p^2: omega(r) = r^p mod p^2
  const teich = {};
  for (let r = 1; r < p; r++) {
    let t = 1;
    for (let k = 0; k < p; k++) t = (t * r) % p2;
    teich[r] = t;
  }

  // Project Mazur-Tate-Teitelbaum measure onto cyclotomic p-part (1 + p Z_p)/(1 + p^2 Z_p) = Z/pZ
  const binMu = new Array(p).fill(0);
  for (let r = 1; r < p2; r++) {
    if (r % p === 0) continue;
    const t = teich[r % p];
    let invT = 1;
    while ((invT * t) % p2 !== 1) invT++;
    const j = (((r * invT) % p2 - 1) / p) % p;
    const mu = (invA * invA * sym2[r] - invA * invA * invA * sym1[r % p]) % p2;
    binMu[j] = ((binMu[j] + mu) % p2 + p2) % p2;
  }

  // Iwasawa power series L_p(E, T) = sum_{j=0}^{p-1} binMu[j] * (1 + T)^j mod (p, T^p)
  const LpModP = [];
  for (let k = 0; k < p; k++) {
    let ck = 0;
    for (let j = k; j < p; j++) {
      let bin = 1;
      for (let i = 1; i <= k; i++) bin = (bin * (j - i + 1)) / i;
      ck += bin * binMu[j];
    }
    LpModP.push(((ck % p) + p) % p);
  }
  const firstNonzero = LpModP.findIndex(v => v !== 0);
  const muZeroVerified = firstNonzero !== -1;
  const lambdaP = muZeroVerified ? firstNonzero : null;

  return {
    label: curve.label,
    conductor: N,
    expectedRank: curve.expectedRank,
    p,
    ap,
    isOrdinary,
    isAnomalous,
    alphaModP2: alpha,
    maxIntErr,
    heckeDistributionExact,
    LpModP,
    muZeroVerified,
    lambdaP,
    katoPinchAchieved: muZeroVerified && lambdaP === curve.expectedRank,
  };
}
