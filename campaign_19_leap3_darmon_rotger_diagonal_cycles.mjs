// Campaign 19 (Frontier Leap 3): Darmon-Rotger Diagonal Cycles on X_0(N)^3,
// Non-Vanishing Genus-Character Triple-Product Derivatives over Real & Imaginary Quadratic Fields on Rank-2 389a1,
// and Kill-First Static Isotypic Projection Audit!

import { runDarmonRotgerGenusAnalysis } from "./util_leap3_darmon_rotger_gks.mjs";

export function runCampaign19() {
  const res = runDarmonRotgerGenusAnalysis();

  const allGenusNonVanishing = res.genusRows.every(r => r.nonVanishingAtOrder1);
  const allStaticTrivialKilled = res.genusRows.every(r => r.staticTrivialProjectionKilled);
  const realQuadCount = res.genusRows.filter(r => r.fieldType === "real_quadratic" && r.nonVanishingAtOrder1).length;
  const imagQuadCount = res.genusRows.filter(r => r.fieldType === "imaginary_quadratic" && r.nonVanishingAtOrder1).length;
  const allTwistsModular = res.twists.every(t => t.modularityErr < 1e-10);

  const allPass =
    res.baseRank === 2 &&
    allGenusNonVanishing &&
    allStaticTrivialKilled &&
    realQuadCount === 2 &&
    imagQuadCount === 2 &&
    allTwistsModular;

  return {
    campaign: "19_leap3_darmon_rotger_diagonal_cycles",
    status: allPass ? "VERIFIED" : "FAILED",
    leap: "LEAP_3_DARMON_ROTGER_TRIPLE_PRODUCT_AND_HIDA_DEFORMATION",
    metrics: {
      baseCurve: res.baseCurve,
      baseRank: res.baseRank,
      realQuadraticGenusNonVanishing: realQuadCount,
      imaginaryQuadraticGenusNonVanishing: imagQuadCount,
      staticTrivialProjectionKilledAll: allStaticTrivialKilled,
      allTwistsModular: allTwistsModular,
    },
    twists: res.twists,
    genusRows: res.genusRows,
    escapeMechanism: res.escapeMechanism,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(runCampaign19(), null, 2));
}
