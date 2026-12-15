import test from "node:test";
import assert from "node:assert/strict";

import {
  CANONICAL_CURVES,
  addPoints,
  analyzeCurve,
  isOnCurve,
  makePoint,
  mulPoint,
  pointEq,
} from "./util_elliptic_exact.mjs";
import { computeLAt1 } from "./util_lfunction_certified.mjs";
import {
  canonicalHeightBSD,
  computeRealPeriodAGM,
  verifyRealPeriodDirectIntegral,
} from "./util_heights_regulator.mjs";
import {
  ivAdd,
  ivMul,
  powBig,
  wittFrobenius,
  wittGhost,
  wittVerschiebung,
} from "./util_leap10_cross_pool_collapse_engine.mjs";
import { lllReduceBasis } from "./util_leap11_reframed_allk_multiprime_lll_engine.mjs";

test("Exact BigInt Weierstrass group law and Nagell-Lutz torsion on canonical curves", () => {
  const c5077 = CANONICAL_CURVES["5077a1"];
  const P = makePoint(0n, 2n);
  const Q = makePoint(1n, 0n);
  const R = makePoint(2n, 0n);
  assert.equal(isOnCurve(c5077, P), true);
  assert.equal(isOnCurve(c5077, Q), true);
  assert.equal(isOnCurve(c5077, R), true);

  const PplusQ = addPoints(c5077, P, Q);
  const QplusP = addPoints(c5077, Q, P);
  assert.equal(pointEq(PplusQ, QplusP), true);

  const lhs = addPoints(c5077, PplusQ, R);
  const rhs = addPoints(c5077, P, addPoints(c5077, Q, R));
  assert.equal(pointEq(lhs, rhs), true);

  const info11 = analyzeCurve(CANONICAL_CURVES["11a1"]);
  assert.equal(info11.conductor, 11);
  assert.equal(info11.torsionOrder, 5);
  assert.equal(info11.tamagawaProduct, 5);
});

test("Tate algorithm conductors, AGM period vs direct integral, and canonical height quadratic axioms", () => {
  const c389 = CANONICAL_CURVES["389a1"];
  const info389 = analyzeCurve(c389);
  assert.equal(info389.conductor, 389);
  assert.equal(info389.torsionOrder, 1);

  const agmPer = computeRealPeriodAGM(c389.ainvs);
  const directOmega = verifyRealPeriodDirectIntegral(c389.ainvs);
  const relErr = Math.abs(agmPer.OmegaE - directOmega) / agmPer.OmegaE;
  assert.ok(relErr < 1e-12, `Expected AGM/direct period agreement < 1e-12, got ${relErr}`);

  const P = makePoint(0n, 0n);
  const twoP = mulPoint(c389, 2, P);
  const hP = canonicalHeightBSD(c389, P, info389);
  const h2P = canonicalHeightBSD(c389, twoP, info389);
  assert.ok(Math.abs(h2P - 4 * hP) < 1e-12);

  const L389 = computeLAt1(c389, { analysis: info389 });
  assert.equal(L389.analyticRank, 2);
  assert.ok(L389.modularityErr < 1e-10);
});

test("IEEE-754 directed-rounding intervals, BigInt Witt F(V(x)) = p*x, and LLL unimodularity", () => {
  const sumIv = ivAdd([0.1, 0.1], [0.2, 0.2]);
  assert.ok(sumIv[0] <= 0.3 && 0.3 <= sumIv[1]);
  const prodIv = ivMul([-1.5, 2.0], [3.0, 4.0]);
  assert.ok(prodIv[0] <= -6.0 && 8.0 <= prodIv[1]);

  const p = 5n;
  const x = [3n, -2n, 7n, 0n];
  const vx = wittVerschiebung(x);
  const fvx = wittFrobenius(vx, p);
  const expectedGhost = wittGhost(x.slice(0, 3), p).map(v => p * v);
  const actualGhost = wittGhost(fvx, p);
  assert.deepEqual(actualGhost, expectedGhost);
  assert.equal(powBig(2n, 10n), 1024n);

  const skewed = [
    [1, 0],
    [17, 1e-3],
  ];
  const red = lllReduceBasis(skewed, 0.99);
  assert.equal(red.absDetU, 1);
  assert.ok(red.orthogonalityDefect <= 1.25);
});
