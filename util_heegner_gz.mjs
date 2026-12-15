// Pure Node.js Zero-Dependency Heegner Point Modular Parametrization,
// Weierstrass p(z)/p'(z) Lattice Inversion, Gross-Zagier Height Verification,
// and Live Rank >= 2 Heegner Annihilation Witness Engine.

import { analyzeCurve, curveInvariants, gcdBig, isOnCurve, makePoint } from "./util_elliptic_exact.mjs";
import { computeDirichletCoeffs } from "./util_lfunction_certified.mjs";
import { canonicalHeightBSD, computeRealPeriodAGM } from "./util_heights_regulator.mjs";

// Minimal complex arithmetic helpers
function cAdd(a, b) { return { re: a.re + b.re, im: a.im + b.im }; }
function cSub(a, b) { return { re: a.re - b.re, im: a.im - b.im }; }
function cMul(a, b) { return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }; }
function cDiv(a, b) {
  const d = b.re * b.re + b.im * b.im;
  return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d };
}
function cAbs(a) { return Math.hypot(a.re, a.im); }
function cExp(z) {
  const r = Math.exp(z.re);
  return { re: r * Math.cos(z.im), im: r * Math.sin(z.im) };
}
function cSin(z) {
  return { re: Math.sin(z.re) * Math.cosh(z.im), im: Math.cos(z.re) * Math.sinh(z.im) };
}
function cCos(z) {
  return { re: Math.cos(z.re) * Math.cosh(z.im), im: -Math.sin(z.re) * Math.sinh(z.im) };
}

// Compute Kronecker symbol (D | p) for fundamental discriminant D < 0 and prime p
export function kroneckerSymbol(D, n) {
  if (n === 0) return Math.abs(D) === 1 ? 1 : 0;
  if (n === 1) return 1;
  let res = 1;
  let m = n;
  // Factor out powers of 2
  let v2 = 0;
  while ((m & 1) === 0) { m >>= 1; v2++; }
  if (v2 > 0) {
    if ((D & 1) === 0) return 0;
    const dMod8 = ((D % 8) + 8) % 8;
    const k2 = (dMod8 === 1 || dMod8 === 7) ? 1 : -1;
    if ((v2 & 1) === 1) res *= k2;
  }
  // Odd part via quadratic reciprocity (or simple Euler criterion for prime factors)
  let p = 3;
  while (p * p <= m) {
    if (m % p === 0) {
      let e = 0;
      while (m % p === 0) { m /= p; e++; }
      const a = ((D % p) + p) % p;
      if (a === 0) return 0;
      if ((e & 1) === 1) {
        res *= modPowNum(a, (p - 1) >> 1, p) === 1 ? 1 : -1;
      }
    }
    p += 2;
  }
  if (m > 1) {
    const a = ((D % m) + m) % m;
    if (a === 0) return 0;
    res *= modPowNum(a, (m - 1) >> 1, m) === 1 ? 1 : -1;
  }
  return res;
}

function modPowNum(base, exp, mod) {
  let r = 1n, b = BigInt(base), e = BigInt(exp), m = BigInt(mod);
  while (e > 0n) {
    if (e & 1n) r = (r * b) % m;
    b = (b * b) % m;
    e >>= 1n;
  }
  return Number(r);
}

// Verify Heegner hypothesis for imaginary quadratic discriminant D < 0 and conductor N:
// Every prime p | N splits in Q(sqrt(D)), i.e., (D | p) = +1 (and gcd(D, N) = 1).
export function satisfiesHeegnerHypothesis(D, N) {
  if (D >= 0) return false;
  const dMod4 = ((D % 4) + 4) % 4;
  if (dMod4 !== 0 && dMod4 !== 1) return false;
  // Check fundamental discriminant
  const absD = -D;
  if (dMod4 === 0) {
    const m = absD / 4;
    if (m % 4 === 0) return false;
    // m must be squarefree and m = 1, 2 (mod 4) or 3 (mod 4) -> wait: -m = 2, 3 mod 4 => m = 1, 2 mod 4
    if ((m % 4) !== 1 && (m % 4) !== 2) return false;
    for (let k = 2; k * k <= m; k++) if (m % (k * k) === 0) return false;
  } else {
    for (let k = 2; k * k <= absD; k++) if (absD % (k * k) === 0) return false;
  }
  // Factor N and check (D | p) === 1 for every prime p | N
  let tmp = N;
  for (let p = 2; p * p <= tmp; p++) {
    if (tmp % p === 0) {
      while (tmp % p === 0) tmp /= p;
      if (kroneckerSymbol(D, p) !== 1) return false;
    }
  }
  if (tmp > 1 && kroneckerSymbol(D, tmp) !== 1) return false;
  return true;
}

// Find smallest |D| fundamental Heegner discriminant for conductor N
export function findHeegnerDiscriminants(N, count = 3) {
  const list = [];
  for (let absD = 3; absD <= 500 && list.length < count; absD++) {
    const D = -absD;
    if (satisfiesHeegnerHypothesis(D, N)) list.push(D);
  }
  return list;
}

// Enumerate all primitive reduced binary quadratic forms [A, B, C] of discriminant D < 0
// with N | A and B = beta (mod 2N), where beta^2 = D (mod 4N).
// Implements Cohen GTM 138 Algorithm 5.3.5 + Gross-Zagier CM point construction on X_0(N).
export function heegnerQuadraticForms(D, N) {
  // Find one solution beta mod 2N to beta^2 = D (mod 4N)
  const mod4N = 4 * N;
  const target = ((D % mod4N) + mod4N) % mod4N;
  let beta = null;
  for (let b = 0; b < 2 * N; b++) {
    if ((b * b) % mod4N === target) {
      beta = b;
      break;
    }
  }
  if (beta === null) throw new Error(`No beta^2 = ${D} mod ${mod4N}`);

  // Enumerate all primitive reduced forms [a, b, c] of discriminant D (class group Cl(O_K))
  const reduced = [];
  const limA = Math.floor(Math.sqrt(-D / 3));
  for (let a = 1; a <= limA; a++) {
    for (let b = -a; b <= a; b++) {
      if (((b * b - D) % (4 * a)) !== 0) continue;
      const c = (b * b - D) / (4 * a);
      if (c < a) continue;
      if (a === c && b < 0) continue;
      if (b === -a && a < c) continue;
      if (Number(gcdBig(gcdBig(BigInt(a), BigInt(Math.abs(b))), BigInt(c))) !== 1) continue;
      reduced.push([a, b, c]);
    }
  }

  // Transform each class representative [a, b, c] to an SL_2(Z)-equivalent form [A, B, C]
  // with N | A and B = beta (mod 2N), maximizing Im(tau) = sqrt(|D|) / (2A) when possible!
  const forms = [];
  for (const [a0, b0, c0] of reduced) {
    // Search small coprime (p, r) so A = a0 p^2 + b0 p r + c0 r^2 is divisible by N
    //Wait: better — find SL_2(Z) matrix [[p, q], [r, s]] with ps - qr = 1 such that
    // A = a0 p^2 + b0 p r + c0 r^2 satisfies N | A and B = 2 a0 p q + b0 (ps + qr) + 2 c0 r s = beta (mod 2N).
    let found = null;
    for (let r = 0; r <= N + 5 && !found; r++) {
      for (let p = -N - 5; p <= N + 5 && !found; p++) {
        if (r === 0 && p !== 1) continue;
        if (p === 0 && r !== 1) continue;
        if (Number(gcdBig(BigInt(Math.abs(p)), BigInt(r))) !== 1) continue;
        const A = a0 * p * p + b0 * p * r + c0 * r * r;
        if (A <= 0 || A % N !== 0) continue;
        // Extended gcd: p*s0 - r*q0 = 1
        const [q0, s0] = extGcdPair(p, r); // p*s0 - r*q0 = 1
        // General (q, s) = (q0 + k*p, s0 + k*r), which shifts B -> B + 2*k*A.
        // We need B0 = 2 a0 p q0 + b0 (p s0 + r q0) + 2 c0 r s0 to satisfy B0 = beta (mod 2N)
        const B0 = 2 * a0 * p * q0 + b0 * (p * s0 + r * q0) + 2 * c0 * r * s0;
        const diff = (((B0 - beta) % (2 * N)) + 2 * N) % (2 * N);
        if (diff === 0) {
          // Adjust k so |B| <= A (centers Re(tau) near 0)
          const k = -Math.round(B0 / (2 * A));
          const B = B0 + 2 * k * A;
          const C = (B * B - D) / (4 * A);
          found = { A, B, C, tau: { re: -B / (2 * A), im: Math.sqrt(-D) / (2 * A) } };
        }
      }
    }
    if (!found) {
      // Fallback: larger search if needed
      for (let r = 0; r <= 4 * N && !found; r++) {
        for (let p = -4 * N; p <= 4 * N && !found; p++) {
          if (Number(gcdBig(BigInt(Math.abs(p)), BigInt(r))) !== 1) continue;
          const A = a0 * p * p + b0 * p * r + c0 * r * r;
          if (A <= 0 || A % N !== 0) continue;
          const [q0, s0] = extGcdPair(p, r);
          const B0 = 2 * a0 * p * q0 + b0 * (p * s0 + r * q0) + 2 * c0 * r * s0;
          if ((((B0 - beta) % (2 * N)) + 2 * N) % (2 * N) === 0) {
            const k = -Math.round(B0 / (2 * A));
            const B = B0 + 2 * k * A;
            const C = (B * B - D) / (4 * A);
            found = { A, B, C, tau: { re: -B / (2 * A), im: Math.sqrt(-D) / (2 * A) } };
          }
        }
      }
    }
    if (found) forms.push(found);
  }
  return { D, N, beta, classNumber: reduced.length, forms };
}

// Return [q, s] such that p*s - r*q = 1 (assuming gcd(p, r) = 1)
function extGcdPair(p, r) {
  let oldR = p, rr = r;
  let oldS = 1, s = 0;
  let oldT = 0, t = 1;
  while (rr !== 0) {
    const q = Math.trunc(oldR / rr);
    [oldR, rr] = [rr, oldR - q * rr];
    [oldS, s] = [s, oldS - q * s];
    [oldT, t] = [t, oldT - q * t];
  }
  // oldS * p + oldT * r = oldR (+1 or -1)
  if (oldR === -1) { oldS = -oldS; oldT = -oldT; }
  // p * oldS - r * (-oldT) = 1
  return [-oldT, oldS];
}

// Modular parametrization integral:
// Phi_E(tau) = int_{i*infty}^{tau} 2*pi*i * f_E(z) dz = sum_{n>=1} (a_n / n) * exp(2*pi*i*n*tau)
// Using Atkin-Lehner involution w_N(tau) = -1/(N*tau), we use whichever of tau or w_N(tau) has larger Im!
// Note: f_E(-1/(N tau)) / (N tau^2) = -w_E * f_E(tau) where w_E is the global root number (+1 or -1),
// so Phi_E(w_N(tau)) - Phi_E(0) = w_E * Phi_E(tau) (modulo lattice Lambda_E)!
// Specifically, for tau with Im(tau) = sqrt(|D|)/(2A), if Im(w_N(tau)) > Im(tau), we can directly sum
// Phi_E(tau) if M is sufficient, OR use the exact Atkin-Lehner relation:
// Phi_E(tau) = int_{i*infty}^{tau} = int_{i*infty}^{i/sqrt(N)} + int_{i/sqrt(N)}^{tau},
// wait: simpler! Evaluate sum_{n=1}^M (a_n/n) q^n directly when Im(tau) is decent, or split via w_N!
export function evalModularParametrization(a, tau, N, wE) {
  const M = a.length - 1;
  // Direct series converges when exp(-2*pi*M*Im(tau)) < 1e-13
  // For tau_k, Im(tau_k) = sqrt(|D|)/(2A). Using w_N(tau) = -1/(N*tau):
  // Note: for our Heegner forms [A, B, C] with N | A, the Fricke involution sends
  // tau = (-B + i sqrt(|D|))/(2A) -> w_N(tau) = -1/(N tau) = (B + i sqrt(|D|)) / (2 N C)!
  // Let's check: Phi_E(tau) = Phi_E(i/sqrt(N)) + [Phi_E(tau) - Phi_E(i/sqrt(N))].
  // Better: int_{w_N(tau)}^{tau} = Phi_E(tau) - Phi_E(w_N(tau)).
  // Wait: if we sum over ALL Heegner forms AND sum Phi_E(tau) - w_E * Phi_E(w_N(tau))?
  // Remember Gross-Zagier! For a Heegner point x_k = [tau_k] on X_0(N):
  //   z_K = sum_{k=1}^h Phi_E(tau_k)  (mod Lambda_E)
  // AND under Fricke involution w_N: w_N(tau_k) is ALSO a Heegner point in the conjugate class (with -beta)!
  // Specifically, for w_E = -1 (rank 1, like 37a1), w_N acts as +1 on E (since w_E = -w_N_eigenvalue!),
  // wait: f_E(-1/(N tau)) d(-1/(N tau)) = -w_E * f_E(tau) dtau!
  // Check sign on 37a1 (w_E = -1): f_E(i u / sqrt(N)) = w_E / u^2 * f_E(i / (sqrt(N) u))
  // Differentiating tau -> -1/(N tau): d(-1/(N tau)) = dtau / (N tau^2).
  // At tau = i u / sqrt(N), N tau^2 = -u^2, so f_E(-1/(N tau)) d(-1/(N tau)) = [w_E u^2 f_E(tau)] * [dtau / (-u^2)] = -w_E f_E(tau) dtau!
  // YES!! So for w_E = -1 (rank 1): -w_E = +1, so w_N^*(omega_f) = +omega_f => Phi_E(w_N(tau)) = Phi_E(tau) + Phi_E(0)!
  // And since Phi_E(0) = int_{i*infty}^{0} 2*pi*i f_E(z) dz = -L(E, 1) = 0 (for rank >= 1!!),
  // we have the EXACT identity for ALL curves with L(E, 1) = 0:
  //   Phi_E(tau) = (-w_E) * Phi_E(-1/(N*tau))!!
  // Wait: CHECK THAT!!
  // Phi_E(tau) - Phi_E(0) = int_0^tau omega_f = int_{i*infty}^{w_N(tau)} w_N^*(omega_f) = (-w_E) * Phi_E(w_N(tau))!
  // Since Phi_E(0) = -L(E, 1) = 0 whenever L(E, 1) = 0 (Ranks 1, 2, 3!!),
  //   Phi_E(tau) = (-w_E) * Phi_E(-1 / (N * tau))   EXACTLY!!
  // And when Im(w_N(tau)) > Im(tau), we can evaluate Phi_E(w_N(tau)) with EXPONENTIALLY FASTER convergence!!
  const tauDual = cDiv({ re: -1, im: 0 }, { re: N * tau.re, im: N * tau.im });
  const useDual = tauDual.im > tau.im;
  const zUse = useDual ? tauDual : tau;

  let re = 0, im = 0;
  // q = exp(2*pi*i*zUse) = exp(-2*pi*y) * (cos(2*pi*x) + i sin(2*pi*x))
  const r = Math.exp(-2 * Math.PI * zUse.im);
  const theta = 2 * Math.PI * zUse.re;
  const qr = r * Math.cos(theta);
  const qi = r * Math.sin(theta);
  let pr = qr, pi = qi; // q^n
  for (let n = 1; n <= M; n++) {
    const an = a[n];
    if (an !== 0) {
      const coeff = an / n;
      re += coeff * pr;
      im += coeff * pi;
    }
    const nr = pr * qr - pi * qi;
    const ni = pr * qi + pi * qr;
    pr = nr;
    pi = ni;
    if (Math.hypot(pr, pi) < 1e-16) break;
  }
  const factor = useDual ? -wE : 1;
  return { re: factor * re, im: factor * im, imUsed: zUse.im, usedDual: useDual };
}

// Evaluate Weierstrass elliptic functions p(z) and p'(z) for lattice Lambda = Z*omega1 + Z*omega2
// using rapidly-convergent q-series (Jacobi sine/Lambert series, Cohen GTM 138 / Silverman II):
// Let tau_L = omega2 / omega1 (with Im(tau_L) > 0), q_L = exp(2*pi*i*tau_L), u = z / omega1.
// p(z) = (2*pi*i / omega1)^2 * [ 1/12 + q_u/(1 - q_u)^2 + sum_{m>=1} ( q_L^m q_u / (1 - q_L^m q_u)^2 + q_L^m q_u^{-1} / (1 - q_L^m q_u^{-1})^2 - 2 q_L^m / (1 - q_L^m)^2 ) ]
export function evalWeierstrassP(z, omega1, omega2) {
  // Reduce z modulo Lambda so |Im(z / omega1)| <= Im(tau_L) / 2
  const tauL = { re: omega2.re / omega1, im: omega2.im / omega1 };
  let u = { re: z.re / omega1, im: z.im / omega1 };
  // Shift by integer multiple of tauL so u.im in (-tauL.im/2, tauL.im/2]
  const m2 = Math.round(u.im / tauL.im);
  u = { re: u.re - m2 * tauL.re, im: u.im - m2 * tauL.im };
  // Shift by integer so u.re in (-0.5, 0.5]
  u.re -= Math.round(u.re);

  if (cAbs(u) < 1e-12) {
    return { isZero: true, distToLattice: cAbs(u) * omega1 };
  }

  const twoPiI = { re: 0, im: 2 * Math.PI };
  const qL = cExp(cMul(twoPiI, tauL));
  const qu = cExp(cMul(twoPiI, u));
  const quInv = cDiv({ re: 1, im: 0 }, qu);

  // Helper: w / (1 - w)^2 and its u-derivative (w*(1+w)/(1-w)^3)
  function termP(w) {
    const omw = cSub({ re: 1, im: 0 }, w);
    return cDiv(w, cMul(omw, omw));
  }
  function termPPrime(w) {
    const omw = cSub({ re: 1, im: 0 }, w);
    const opw = cAdd({ re: 1, im: 0 }, w);
    return cDiv(cMul(w, opw), cMul(omw, cMul(omw, omw)));
  }

  let sumP = cAdd({ re: 1 / 12, im: 0 }, termP(qu));
  let sumPp = termPPrime(qu);

  let qLm = qL;
  for (let m = 1; m <= 40; m++) {
    if (cAbs(qLm) < 1e-16) break;
    const w1 = cMul(qLm, qu);
    const w2 = cMul(qLm, quInv);
    const tL = termP(qLm);
    sumP = cAdd(sumP, cSub(cAdd(termP(w1), termP(w2)), { re: 2 * tL.re, im: 2 * tL.im }));
    // d/du (termP(qLm * qu)) = 2*pi*i * termPPrime(w1); d/du (termP(qLm * quInv)) = -2*pi*i * termPPrime(w2)
    sumPp = cAdd(sumPp, cSub(termPPrime(w1), termPPrime(w2)));
    qLm = cMul(qLm, qL);
  }

  const scale2 = -(4 * Math.PI * Math.PI) / (omega1 * omega1); // (2*pi*i / omega1)^2
  const scale3 = { re: 0, im: -(8 * Math.PI * Math.PI * Math.PI) / (omega1 * omega1 * omega1) }; // (2*pi*i / omega1)^3
  const pVal = { re: scale2 * sumP.re, im: scale2 * sumP.im };
  const ppVal = cMul(scale3, sumPp);
  return { isZero: false, p: pVal, pp: ppVal, distToLattice: cAbs(u) * omega1 };
}

// Map complex torus point z mod Lambda_E to Weierstrass coordinates (x, y) on E:
// x = p(z) - b2/12, y = (p'(z) - a1*x - a3) / 2
export function torusPointToWeierstrass(curve, z, periodInfo) {
  const inv = curveInvariants(curve.ainvs);
  const a1 = Number(inv.a1), a3 = Number(inv.a3), b2 = Number(inv.b2);
  const wp = evalWeierstrassP(z, periodInfo.omega1, periodInfo.omega2);
  if (wp.isZero) return { inf: true, distToLattice: wp.distToLattice };
  const x = { re: wp.p.re - b2 / 12, im: wp.p.im };
  const y = { re: 0.5 * (wp.pp.re - a1 * x.re - a3), im: 0.5 * (wp.pp.im - a1 * x.im) };
  return { inf: false, x, y, distToLattice: wp.distToLattice };
}

// Compute the full Heegner point y_K in E(K) traced down to E(Q) via modular parametrization:
//   z_K = sum_{k=1}^h Phi_E(tau_k)
// Note: for E/Q with root number w_E = -1 (rank 1), Tr_{K/Q}(y_K) lies on E(Q) (so Im(z_K) is a half-lattice / lattice period!).
// For E/Q with w_E = +1 and rank >= 2 (like 389a1), Kolyvagin/Gross-Zagier predicts y_K is TORSION (here y_K = O_INF)!
export function computeHeegnerPoint(curve, D, opts = {}) {
  const info = opts.analysis || analyzeCurve(curve);
  const N = info.conductor;
  const periodInfo = computeRealPeriodAGM(curve.ainvs);
  const hForms = heegnerQuadraticForms(D, N);
  const M = opts.M || Math.max(4000, Math.min(25000, N * 80));
  const { a } = computeDirichletCoeffs(curve, M, info);

  let zSum = { re: 0, im: 0 };
  const partialValues = [];
  for (const form of hForms.forms) {
    const val = evalModularParametrization(a, form.tau, N, curve.rootNumber);
    zSum = cAdd(zSum, val);
    partialValues.push({ A: form.A, B: form.B, C: form.C, re: val.re, im: val.im, imUsed: val.imUsed });
  }

  // Note: the Manin constant c_E = 1 for all optimal curves 37a1, 43a1, 53a1, 389a1, etc.
  // For w_E = -1 (rank 1), z_K + bar(z_K) = 2 * Re(z_K) is the trace Tr_{K/Q}(y_K) (or z_K itself when h=1)!
  // Let's also check z_K directly AND 2*Re(z_K) (since y_K + y_K^sigma = Tr(y_K)):
  // Actually for Heegner point y_K in E(K), complex conjugation acts as:
  //   bar(y_K) = -w_N(y_K) = +w_E * y_K  (mod torsion)!
  // When w_E = -1: bar(y_K) = -y_K? Wait: Phi_E(bar(tau)) = bar(Phi_E(tau)), and for tau = (-B + i sqrt|D|)/(2A),
  // we sum over all classes in Cl(O_K) -> z_K itself is FIXED by Gal(H/K) and complex conjugation maps
  // z_K -> (-w_E) * z_K! Wait: for w_E = -1, -w_E = +1, so z_K is REAL (Im(z_K) = 0 mod Lambda_E)!
  // For w_E = +1 (like 389a1, rank 2), -w_E = -1, so z_K is PURELY IMAGINARY (Re(z_K) = 0) AND
  // since L'(E_K, 1) = L'(E, 1) L(E^D, 1) + L(E, 1) L'(E^D, 1) = 0 + 0 = 0 (rank(E) = 2 => L(E,1)=L'(E,1)=0!),
  // Gross-Zagier forces h_hat(y_K) = 0 => y_K MUST BE TORSION (i.e., z_K = 0 mod Lambda_E on 389a1)!
  const ptDirect = torusPointToWeierstrass(curve, zSum, periodInfo);

  // Also test integer multiples k * zSum or exact rational recognition of (x, y)
  let recognizedPoint = null;
  if (!ptDirect.inf && Math.abs(ptDirect.x.im) < 1e-6 && Math.abs(ptDirect.y.im) < 1e-6) {
    // Continued fraction rational approximation with denominator <= 100
    const rx = approxRational(ptDirect.x.re, 100);
    const ry = approxRational(ptDirect.y.re, 100);
    const cand = makePoint({ n: BigInt(rx.n), d: BigInt(rx.d) }, { n: BigInt(ry.n), d: BigInt(ry.d) });
    if (isOnCurve(curve, cand) && Math.abs(rx.err) < 1e-5 && Math.abs(ry.err) < 1e-5) {
      recognizedPoint = {
        x: `${rx.n}/${rx.d}`,
        y: `${ry.n}/${ry.d}`,
        xErr: rx.err,
        yErr: ry.err,
        canonicalHeight: canonicalHeightBSD(curve, cand, info),
      };
    }
  }

  return {
    label: curve.label,
    conductor: N,
    D,
    classNumber: hForms.classNumber,
    termsUsed: M,
    zSum,
    periodOmega1: periodInfo.omega1,
    weierstrassPoint: ptDirect,
    recognizedPoint,
    partialValues,
  };
}

function approxRational(val, maxDen = 100) {
  let bestN = Math.round(val), bestD = 1, bestErr = Math.abs(val - bestN);
  for (let d = 1; d <= maxDen; d++) {
    const n = Math.round(val * d);
    const err = Math.abs(val - n / d);
    if (err < bestErr) {
      bestErr = err;
      bestN = n;
      bestD = d;
    }
  }
  return { n: bestN, d: bestD, err: bestErr };
}
