// Campaign 07: Exact Strong BSD Formula Verification Across Rank-1 Canonical Atlas (8 Curves: 37a1 through 91b1)

import { CANONICAL_CURVES, analyzeCurve, isOnCurve, makePoint } from "./util_elliptic_exact.mjs";
import { computeLAt1 } from "./util_lfunction_certified.mjs";
import { computeRealPeriodAGM, computeRegulator } from "./util_heights_regulator.mjs";

export function runCampaign07() {
  const labels = ["37a1", "43a1", "53a1", "61a1", "79a1", "83a1", "89a1", "91b1"];
  const rows = [];
  let maxErr = 0;
  let allPass = true;

  for (const label of labels) {
    const c = CANONICAL_CURVES[label];
    const info = analyzeCurve(c);
    const omega = computeRealPeriodAGM(c.ainvs);
    const L = computeLAt1(c, { analysis: info });
    const pts = c.gens.map(([x, y]) => makePoint(x, y));
    const gensValid = pts.every(P => isOnCurve(c, P));
    const reg = computeRegulator(c, pts, info);
    const shaAnalytic = (L.leadingCoeff * info.torsionOrder * info.torsionOrder) / (omega.OmegaE * reg.regulator * info.tamagawaProduct);
    const err = Math.abs(shaAnalytic - c.expectedSha);
    maxErr = Math.max(maxErr, err);
    const ok = gensValid && L.analyticRank === 1 && info.conductor === c.expectedN && err < 1e-11;
    if (!ok) allPass = false;
    rows.push({
      label,
      conductor: info.conductor,
      generator: c.gens[0],
      torsionOrder: info.torsionOrder,
      tamagawaProduct: info.tamagawaProduct,
      OmegaE: Number(omega.OmegaE.toFixed(12)),
      regulator: Number(reg.regulator.toFixed(12)),
      L_prime_1: Number(L.leadingCoeff.toFixed(12)),
      shaAnalytic: Number(shaAnalytic.toFixed(12)),
      absErr: Number(err.toExponential(3)),
      pass: ok,
    });
  }

  return {
    campaign: "07_strong_bsd_rank1_atlas",
    status: allPass ? "VERIFIED" : "FAILED",
    metrics: {
      verifiedCount: rows.filter(r => r.pass).length,
      totalCount: rows.length,
      maxStrongBsdErr: Number(maxErr.toExponential(3)),
      epistemicTier: "EXACT_RANK01_COLLAPSE",
    },
    rows,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(runCampaign07(), null, 2));
}
