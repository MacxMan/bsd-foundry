// Campaign 03: Certified Modular L^(r)(E, 1) Engine, Mellin-Barnes Overlap, Atkin-Lehner Modularity & Parity

import { CANONICAL_CURVES, analyzeCurve } from "./util_elliptic_exact.mjs";
import { computeLAt1, selfTestIkOverlap } from "./util_lfunction_certified.mjs";

export function runCampaign03() {
  const ikOverlap = selfTestIkOverlap();
  const maxIkOverlapErr = Math.max(ikOverlap.I_0, ikOverlap.I_1, ikOverlap.I_2);

  const rows = [];
  let maxModErr = 0;
  let allPass = maxIkOverlapErr < 1e-14;

  for (const [label, c] of Object.entries(CANONICAL_CURVES)) {
    const info = analyzeCurve(c);
    const L = computeLAt1(c, { analysis: info });
    maxModErr = Math.max(maxModErr, L.modularityErr);
    const parityMatch = L.inferredRootNumber === c.rootNumber && ((c.expectedRank % 2 === 0 ? 1 : -1) === L.inferredRootNumber);
    const rankMatch = L.analyticRank === c.expectedRank;
    const modOk = L.modularityErr < 1e-10;
    const ok = parityMatch && rankMatch && modOk && L.leadingCoeff > 0;
    if (!ok) allPass = false;
    rows.push({
      label,
      conductor: info.conductor,
      termsUsed: L.termsUsed,
      rootNumber: L.inferredRootNumber,
      analyticRank: L.analyticRank,
      expectedRank: c.expectedRank,
      leadingCoeff: Number(L.leadingCoeff.toFixed(12)),
      modularityErr: Number(L.modularityErr.toExponential(3)),
      tailBound: Number(L.tailBound.toExponential(2)),
      pass: ok,
    });
  }

  return {
    campaign: "03_modular_lfunction_parity",
    status: allPass ? "VERIFIED" : "FAILED",
    metrics: {
      curvesVerified: rows.filter(r => r.pass).length,
      totalCurves: rows.length,
      maxIkSeriesQuadratureOverlapErr: Number(maxIkOverlapErr.toExponential(3)),
      maxAtkinLehnerModularityErr: Number(maxModErr.toExponential(3)),
      ranksCovered: [0, 1, 2, 3],
    },
    ikOverlap,
    rows,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(runCampaign03(), null, 2));
}
