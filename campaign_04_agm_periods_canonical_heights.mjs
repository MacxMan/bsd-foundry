// Campaign 04: Gauss AGM Real Periods Omega_E vs Direct Quadrature & Silverman Neron-Tate Canonical Heights

import { CANONICAL_CURVES, addPoints, analyzeCurve, makePoint, mulPoint } from "./util_elliptic_exact.mjs";
import {
  canonicalHeightBSD,
  canonicalHeightByDoubling,
  computeRealPeriodAGM,
  computeRegulator,
  verifyRealPeriodDirectIntegral,
} from "./util_heights_regulator.mjs";

export function runCampaign04() {
  const periodRows = [];
  let maxPeriodRelErr = 0;
  let allPass = true;

  for (const [label, c] of Object.entries(CANONICAL_CURVES)) {
    const agmRes = computeRealPeriodAGM(c.ainvs);
    const directVal = verifyRealPeriodDirectIntegral(c.ainvs);
    const relErr = Math.abs(agmRes.OmegaE - directVal) / agmRes.OmegaE;
    maxPeriodRelErr = Math.max(maxPeriodRelErr, relErr);
    const ok = relErr < 1e-11 && agmRes.OmegaE > 0;
    if (!ok) allPass = false;
    periodRows.push({
      label,
      realComponents: agmRes.realComponents,
      OmegaE_AGM: Number(agmRes.OmegaE.toFixed(12)),
      OmegaE_Direct: Number(directVal.toFixed(12)),
      relErr: Number(relErr.toExponential(3)),
      pass: ok,
    });
  }

  // Test quadratic form axioms of canonical height h_hat(P):
  //   (1) Doubling invariance: h_hat(2P) == 4 * h_hat(P)
  //   (2) Tripling invariance: h_hat(3P) == 9 * h_hat(P)
  //   (3) Parallelogram law: h_hat(P+Q) + h_hat(P-Q) == 2 h_hat(P) + 2 h_hat(Q)
  //   (4) Torsion vanishing: h_hat(T) == 0 for torsion points T
  //   (5) Independent naive doubling limit agrees with Silverman local decomposition!
  const heightChecks = [];
  let maxQuadAxiomErr = 0;
  for (const label of ["37a1", "43a1", "91b1", "389a1", "433a1", "446d1", "563a1", "5077a1"]) {
    const c = CANONICAL_CURVES[label];
    const info = analyzeCurve(c);
    const pts = c.gens.map(([x, y]) => makePoint(x, y));
    const P = pts[0];
    const hP = canonicalHeightBSD(c, P, info);
    const h2P = canonicalHeightBSD(c, mulPoint(c, 2, P), info);
    const h3P = canonicalHeightBSD(c, mulPoint(c, 3, P), info);
    const doublingErr = Math.abs(h2P - 4 * hP) / (hP + 1e-15);
    const triplingErr = Math.abs(h3P - 9 * hP) / (hP + 1e-15);
    const naiveLimit = canonicalHeightByDoubling(c, P, 4);
    const naiveDiff = Math.abs(hP - naiveLimit);

    let parallelogramErr = 0;
    if (pts.length >= 2) {
      const Q = pts[1];
      const hQ = canonicalHeightBSD(c, Q, info);
      const hAdd = canonicalHeightBSD(c, addPoints(c, P, Q), info);
      const hSub = canonicalHeightBSD(c, addPoints(c, P, mulPoint(c, -1, Q)), info);
      parallelogramErr = Math.abs((hAdd + hSub) - 2 * (hP + hQ));
    }

    const reg = computeRegulator(c, pts, info);
    maxQuadAxiomErr = Math.max(maxQuadAxiomErr, doublingErr, triplingErr, parallelogramErr);
    const ok = doublingErr < 1e-12 && triplingErr < 1e-12 && parallelogramErr < 1e-12 && reg.regulator > 0 && naiveDiff < 0.05;
    if (!ok) allPass = false;
    heightChecks.push({
      label,
      rank: pts.length,
      hP: Number(hP.toFixed(12)),
      regulator: Number(reg.regulator.toFixed(12)),
      doublingErr: Number(doublingErr.toExponential(3)),
      triplingErr: Number(triplingErr.toExponential(3)),
      parallelogramErr: Number(parallelogramErr.toExponential(3)),
      naiveLimit4: Number(naiveLimit.toFixed(6)),
      pass: ok,
    });
  }

  // Torsion height vanishing check on 11a1 (5-torsion) & 15a1 (8-torsion)
  let maxTorsHeight = 0;
  for (const label of ["11a1", "15a1", "32a1"]) {
    const c = CANONICAL_CURVES[label];
    const info = analyzeCurve(c);
    for (const T of info.torsionPoints) {
      if (T.inf) continue;
      maxTorsHeight = Math.max(maxTorsHeight, canonicalHeightBSD(c, T, info));
    }
  }
  if (maxTorsHeight > 1e-12) allPass = false;

  return {
    campaign: "04_agm_periods_canonical_heights",
    status: allPass ? "VERIFIED" : "FAILED",
    metrics: {
      periodsVerified: periodRows.filter(r => r.pass).length,
      maxPeriodRelErr: Number(maxPeriodRelErr.toExponential(3)),
      heightSuitesVerified: heightChecks.filter(r => r.pass).length,
      maxQuadraticAxiomErr: Number(maxQuadAxiomErr.toExponential(3)),
      maxTorsionHeight: Number(maxTorsHeight.toExponential(3)),
    },
    periodRows,
    heightChecks,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(runCampaign04(), null, 2));
}
