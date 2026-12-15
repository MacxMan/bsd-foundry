// Campaign 06: Exact Strong BSD Formula on Non-Trivial Perfect-Square Sha Staircase (|Sha| = 4, 9, 25)

import { CANONICAL_CURVES, analyzeCurve } from "./util_elliptic_exact.mjs";
import { computeLAt1 } from "./util_lfunction_certified.mjs";
import { computeRealPeriodAGM } from "./util_heights_regulator.mjs";

export function runCampaign06() {
  const curves = [
    CANONICAL_CURVES["571a1"],
    CANONICAL_CURVES["960d1"],
    CANONICAL_CURVES["681b1"],
    CANONICAL_CURVES["1058d1"],
    {
      label: "E_17",
      ainvs: [0, 0, 0, -289, 0],
      expectedN: 9248,
      expectedRank: 0,
      expectedSha: 4,
      rootNumber: +1,
      gens: [],
    },
  ];

  const rows = [];
  let maxErr = 0;
  let allPass = true;

  for (const c of curves) {
    const info = analyzeCurve(c);
    const omega = computeRealPeriodAGM(c.ainvs);
    const L = computeLAt1(c, { analysis: info });
    const shaAnalytic = (L.leadingCoeff * info.torsionOrder * info.torsionOrder) / (omega.OmegaE * info.tamagawaProduct);
    const rounded = Math.round(shaAnalytic);
    const sqrtRounded = Math.round(Math.sqrt(rounded));
    const isPerfectSquare = sqrtRounded * sqrtRounded === rounded;
    const err = Math.abs(shaAnalytic - c.expectedSha);
    maxErr = Math.max(maxErr, err);
    const ok = L.analyticRank === 0 && info.conductor === c.expectedN && isPerfectSquare && err < 1e-10;
    if (!ok) allPass = false;
    rows.push({
      label: c.label,
      conductor: info.conductor,
      torsionOrder: info.torsionOrder,
      tamagawaProduct: info.tamagawaProduct,
      OmegaE: Number(omega.OmegaE.toFixed(12)),
      L_E_1: Number(L.leadingCoeff.toFixed(12)),
      shaAnalytic: Number(shaAnalytic.toFixed(12)),
      expectedSha: c.expectedSha,
      casselsTateRoot: sqrtRounded,
      isPerfectSquare,
      absErr: Number(err.toExponential(3)),
      pass: ok,
    });
  }

  return {
    campaign: "06_strong_bsd_rank0_nontrivial_sha",
    status: allPass ? "VERIFIED" : "FAILED",
    metrics: {
      verifiedCount: rows.filter(r => r.pass).length,
      totalCount: rows.length,
      shaSquareOrdersObserved: [...new Set(rows.map(r => r.expectedSha))].sort((a, b) => a - b),
      maxAbsErr: Number(maxErr.toExponential(3)),
      casselsTateSquarenessAllVerified: rows.every(r => r.isPerfectSquare),
    },
    rows,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(runCampaign06(), null, 2));
}
