// Campaign 08: Exact Strong BSD Formula in the Unproven Higher-Rank Regime (Rank 2: 389a1, 433a1, 446d1, 563a1; Rank 3: 5077a1)

import { CANONICAL_CURVES, analyzeCurve, isOnCurve, makePoint } from "./util_elliptic_exact.mjs";
import { computeLAt1 } from "./util_lfunction_certified.mjs";
import { computeRealPeriodAGM, computeRegulator } from "./util_heights_regulator.mjs";

export function runCampaign08() {
  const labels = ["389a1", "433a1", "446d1", "563a1", "5077a1"];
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
    // Check strict positive-definiteness of Gram height matrix (algebraic independence of generators!)
    const gramPosDef = reg.regulator > 1e-4;
    const shaAnalytic = (L.leadingCoeff * info.torsionOrder * info.torsionOrder) / (omega.OmegaE * reg.regulator * info.tamagawaProduct);
    const err = Math.abs(shaAnalytic - c.expectedSha);
    maxErr = Math.max(maxErr, err);
    const ok = gensValid && gramPosDef && L.analyticRank === c.expectedRank && info.conductor === c.expectedN && err < 1e-11;
    if (!ok) allPass = false;
    rows.push({
      label,
      conductor: info.conductor,
      analyticRank: L.analyticRank,
      algebraicRankLowerBound: pts.length,
      generators: c.gens,
      tamagawaProduct: info.tamagawaProduct,
      OmegaE: Number(omega.OmegaE.toFixed(12)),
      regulator: Number(reg.regulator.toFixed(12)),
      L_leading_over_rfact: Number(L.leadingCoeff.toFixed(12)),
      shaAnalytic: Number(shaAnalytic.toFixed(12)),
      absErr: Number(err.toExponential(3)),
      modularityErr: Number(L.modularityErr.toExponential(3)),
      pass: ok,
    });
  }

  return {
    campaign: "08_strong_bsd_rank2_rank3",
    status: allPass ? "VERIFIED" : "FAILED",
    metrics: {
      verifiedCount: rows.filter(r => r.pass).length,
      totalCount: rows.length,
      rank2Count: rows.filter(r => r.analyticRank === 2).length,
      rank3Count: rows.filter(r => r.analyticRank === 3).length,
      maxStrongBsdErr: Number(maxErr.toExponential(3)),
      epistemicTier: "HIGHER_RANK_WITNESS",
      caveat: "Finite-scale exact verification of specific curves does not establish general Rank >= 2 BSD (Gross-Zagier-Kolyvagin Euler system collapses at r >= 2).",
    },
    rows,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(runCampaign08(), null, 2));
}
