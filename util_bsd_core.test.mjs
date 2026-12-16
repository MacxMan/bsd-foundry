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

import {
  computeRigorousDeligneTailBound,
  discoverCodim1PointsNonCircular,
  liftQuarticPointToWeierstrass,
} from "./util_leap12_global_symmetry_breaker_and_adelic_closure.mjs";

test("Phase XV 2-covering quartic lift, non-circular codim-1 discovery, and Deligne tail bound", () => {
  // Exact BigInt lift of C_17: w^2 = 17 z^4 - 68 t^4 at (z=3, t=2) onto E_34: y^2 = x^3 - 1156 x
  const lift = liftQuarticPointToWeierstrass(17, 0, -68, 3, 2);
  assert.ok(lift !== null);
  assert.equal(lift.w, 17);
  assert.equal(lift.pointStr, "(153/4, 867/8)");
  assert.equal(lift.onCurve, true);
  assert.equal(lift.infiniteOrderCertified, true);

  // Non-circular codimension-1 discovery finds 1 point on Rank-2 389a1 and 2 points on Rank-3 5077a1
  const c389 = CANONICAL_CURVES["389a1"];
  const d389 = discoverCodim1PointsNonCircular(c389, 1);
  assert.equal(d389.foundCount, 1);
  assert.equal(d389.certifiedIndependent, true);
  assert.equal(d389.zeroAnalyticInputUsed, true);

  const c5077 = CANONICAL_CURVES["5077a1"];
  const d5077 = discoverCodim1PointsNonCircular(c5077, 2);
  assert.equal(d5077.foundCount, 2);
  assert.equal(d5077.certifiedIndependent, true);

  // Rigorous Deligne exponential tail bound at effective cutoff M_eff for 5077a1 (r=3)
  const tail5077 = computeRigorousDeligneTailBound(5077, 431, 3);
  assert.ok(tail5077 > 0 && tail5077 < 1e-18);
});

import {
  computeKedlayaFrobenius,
  computePadicRegulator,
  computeTatePeriodAndLInvariant,
  verifyHighPrecisionPadicStrongBSDAt5,
} from "./util_leap13_padic_heights_tate_linvariant_and_algebraicity.mjs";

test("Phase XVI Kedlaya Frobenius, Mazur-Stein-Tate p-adic heights, Rank-2 p-adic Strong BSD mod 625, and Tate L-invariants", () => {
  const c389 = CANONICAL_CURVES["389a1"];
  const ked = computeKedlayaFrobenius(c389.ainvs, 5, 4);
  assert.equal(ked.ap, -3);
  assert.equal(ked.detEqualsP, true);
  assert.equal(ked.hodgeDivisible, true);
  assert.equal(ked.eigenvectorExact, true);
  assert.equal(ked.alpha, 407n);

  const reg = computePadicRegulator(c389, 5, 4, { kedlaya: ked });
  assert.equal(reg.quadraticScalingExact, true);

  const hpRank2 = verifyHighPrecisionPadicStrongBSDAt5("389a1");
  assert.equal(hpRank2.highPrecisionLockExact, true);
  assert.equal(hpRank2.wrongSignRejected, true);
  assert.equal(hpRank2.LpDerivModTarget, 400);

  const tate389 = computeTatePeriodAndLInvariant(c389, 389, 6);
  assert.equal(tate389.ordQ, 1);
  assert.equal(tate389.jInversionExact, true);
  assert.equal(tate389.LInvDivPModP, 191);
  assert.equal(tate389.LInvNonZeroModP2, true);
});

import {
  computeWittDepthEscapeTable,
  runDepth3CubicChabautyRank2,
  verifyGenus2VisibilityE17E34,
} from "./util_leap14_nonabelian_cubic_chabauty_and_genus2_visibility.mjs";

test("Phase XVII non-Abelian Depth-3 Cubic Chabauty on 389a1, Fisher genus-2 Sha(E_17)[2] visibility, and Witt depth-8 escape", () => {
  const cc389 = runDepth3CubicChabautyRank2("389a1", 7, 6);
  assert.equal(cc389.cubicChabautyVerified, true);
  assert.equal(cc389.depth2BlindnessConfirmed, true);
  assert.equal(cc389.heldOutDirectExact, cc389.heldOutTotal);
  assert.ok(cc389.resultantZeroOnHeldOut >= 3);
  assert.equal(cc389.allPerturbationsNonZero, true);

  const vis17 = verifyGenus2VisibilityE17E34();
  assert.equal(vis17.fullSha2VisibleInSingleAbelianSurface, true);
  assert.equal(vis17.sel2E17Order, 16);
  assert.equal(vis17.sha2E17Order, 4);
  assert.equal(vis17.nonTrivialShaCosetsCovered, 3);

  const witt = computeWittDepthEscapeTable(10);
  assert.equal(witt.depth2AmbientDim, 2);
  assert.equal(witt.depth3AmbientDim, 4);
  assert.equal(witt.depth8AmbientDim, 70);
  assert.equal(witt.overtakesRank31ByDepth8, true);
});

import {
  SPINE_EXTRA_CURVES,
  evaluateWeilMestreRankPeeling,
  runEmissionSchurLadderAndRank4StrongBSD,
  runVisibilityConservationAndBlockSchurSpine,
} from "./util_leap15_allr_problem_spanning_bsd_spine.mjs";

test("Phase XVIII all-r Weil-Mestre rank peeling (Ranks 0/2/4), Rank-4 234446a1 Strong BSD & p-adic GL_4(Z) invariance, and E_17 x E_34 visibility conservation", () => {
  const r0 = evaluateWeilMestreRankPeeling(CANONICAL_CURVES["11a1"], 3.0, 10);
  const r2 = evaluateWeilMestreRankPeeling(CANONICAL_CURVES["389a1"], 3.0, 10);
  const r4 = evaluateWeilMestreRankPeeling(SPINE_EXTRA_CURVES["234446a1"], 3.6, 12);
  assert.equal(r0.rankLocked, true);
  assert.equal(r2.rankLocked, true);
  assert.equal(r4.rankLocked, true);
  assert.ok(Math.abs(r4.rMestre - 4) < 0.005);

  const partC = runEmissionSchurLadderAndRank4StrongBSD();
  assert.equal(partC.allLaddersPositiveDefinite, true);
  assert.equal(partC.rank4StrongBSD.strongBSDLocked, true);
  assert.ok(Math.abs(partC.rank4StrongBSD.shaAnalytic - 1.0) < 1e-7);
  assert.equal(partC.allPadicNonDegenerateAndInvariant, true);

  const partD = runVisibilityConservationAndBlockSchurSpine();
  assert.equal(partD.verified, true);
  assert.equal(partD.e34StrongBSD.q1q2SaturatedIndex1Basis, true);
  assert.ok(partD.productConservation.absErr < 1e-10);
});



