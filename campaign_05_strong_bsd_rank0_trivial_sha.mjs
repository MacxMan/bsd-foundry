// Campaign 05: Exact Strong BSD Formula Verification on Rank-0 Trivial-Sha Canonical Curves (11a1, 14a1, 15a1, 32a1, 37b1)

import { CANONICAL_CURVES, analyzeCurve } from "./util_elliptic_exact.mjs";
import { computeLAt1 } from "./util_lfunction_certified.mjs";
import { computeRealPeriodAGM } from "./util_heights_regulator.mjs";

export function runCampaign05() {
  const labels = ["11a1", "14a1", "15a1", "32a1", "37b1"];
  const rows = [];
  let maxErr = 0;
  let allPass = true;

  for (const label of labels) {
    const c = CANONICAL_CURVES[label];
    const info = analyzeCurve(c);
    const omega = computeRealPeriodAGM(c.ainvs);
    const L = computeLAt1(c, { analysis: info });
    const shaAnalytic = (L.leadingCoeff * info.torsionOrder * info.torsionOrder) / (omega.OmegaE * info.tamagawaProduct);
    const err = Math.abs(shaAnalytic - 1);
    maxErr = Math.max(maxErr, err);
    const ok = L.analyticRank === 0 && info.conductor === c.expectedN && err < 1e-12;
    if (!ok) allPass = false;
    rows.push({
      label,
      conductor: info.conductor,
      torsionOrder: info.torsionOrder,
      torsionStructure: info.torsionStructure,
      tamagawaProduct: info.tamagawaProduct,
      realComponents: omega.realComponents,
      OmegaE: Number(omega.OmegaE.toFixed(12)),
      L_E_1: Number(L.leadingCoeff.toFixed(12)),
      shaAnalytic: Number(shaAnalytic.toFixed(12)),
      absErrFrom1: Number(err.toExponential(3)),
      pass: ok,
    });
  }

  return {
    campaign: "05_strong_bsd_rank0_trivial_sha",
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
  console.log(JSON.stringify(runCampaign05(), null, 2));
}
