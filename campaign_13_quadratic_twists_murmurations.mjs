// Campaign 13: Quadratic Twist Family of 11a1 (Goldfeld Rank Distribution + Rank-2 Twist D=-47) & He-Lee-Oliver-Pozdnyakov Murmurations

import { CANONICAL_CURVES, analyzeCurve } from "./util_elliptic_exact.mjs";
import { computeLAt1 } from "./util_lfunction_certified.mjs";
import { computeRealPeriodAGM } from "./util_heights_regulator.mjs";
import { computeMurmurationSignal } from "./util_sato_tate_murmurations.mjs";

export function runCampaign13() {
  // Fundamental discriminants D = 1 (mod 4) with 11 not dividing D -> global minimal quadratic twists of 11a1!
  const Ds = [-47, -43, -39, -35, -31, -23, -19, -15, -7, -3, 5, 13, 17, 21, 29, 37, 41];
  const twistRows = [];
  const rankCounts = { 0: 0, 1: 0, 2: 0 };
  let maxModErr = 0;
  let allPass = true;

  for (const D of Ds) {
    const ainvs = [0, -D, 1, -10 * D * D, (-79 * D * D * D - 1) / 4];
    const c = { label: `11a1_D${D}`, ainvs };
    const info = analyzeCurve(c);
    const L = computeLAt1(c, { analysis: info });
    const omega = computeRealPeriodAGM(c.ainvs);
    maxModErr = Math.max(maxModErr, L.modularityErr);
    rankCounts[L.analyticRank] = (rankCounts[L.analyticRank] || 0) + 1;

    let shaEst = null;
    if (L.analyticRank === 0) {
      shaEst = (L.leadingCoeff * info.torsionOrder * info.torsionOrder) / (omega.OmegaE * info.tamagawaProduct);
      const rounded = Math.round(shaEst);
      const rt = Math.round(Math.sqrt(rounded));
      if (Math.abs(shaEst - rounded) > 1e-6 || rt * rt !== rounded) allPass = false;
    }
    if (L.modularityErr > 1e-9) allPass = false;
    twistRows.push({
      D,
      conductor: info.conductor,
      rootNumber: L.inferredRootNumber,
      analyticRank: L.analyticRank,
      modularityErr: Number(L.modularityErr.toExponential(3)),
      shaAnalyticIfRank0: shaEst !== null ? Number(shaEst.toFixed(9)) : null,
    });
  }

  // Verify rank-2 quadratic twist at D = -47 and parity balance across the 17 twists
  const rank2TwistDetected = twistRows.some(r => r.D === -47 && r.analyticRank === 2);
  if (!rank2TwistDetected || rankCounts[0] < 4 || rankCounts[1] < 4) allPass = false;

  // Compute He-Lee-Oliver-Pozdnyakov murmuration signal separating even-rank vs odd-rank canonical + twist curves
  const evenEnsemble = [
    CANONICAL_CURVES["11a1"],
    CANONICAL_CURVES["14a1"],
    CANONICAL_CURVES["15a1"],
    CANONICAL_CURVES["37b1"],
    CANONICAL_CURVES["571a1"],
    CANONICAL_CURVES["681b1"],
    CANONICAL_CURVES["960d1"],
    CANONICAL_CURVES["389a1"],
    CANONICAL_CURVES["433a1"],
    CANONICAL_CURVES["446d1"],
    CANONICAL_CURVES["563a1"],
  ];
  const oddEnsemble = [
    CANONICAL_CURVES["37a1"],
    CANONICAL_CURVES["43a1"],
    CANONICAL_CURVES["53a1"],
    CANONICAL_CURVES["61a1"],
    CANONICAL_CURVES["79a1"],
    CANONICAL_CURVES["83a1"],
    CANONICAL_CURVES["89a1"],
    CANONICAL_CURVES["91b1"],
    CANONICAL_CURVES["5077a1"],
  ];
  const murmuration = computeMurmurationSignal(evenEnsemble, oddEnsemble, 250);
  if (murmuration.signChanges < 5) allPass = false;

  return {
    campaign: "13_quadratic_twists_murmurations",
    status: allPass ? "VERIFIED" : "FAILED",
    metrics: {
      twistsAnalyzed: twistRows.length,
      rankCounts,
      rank2TwistAtDMinus47: rank2TwistDetected,
      maxTwistModularityErr: Number(maxModErr.toExponential(3)),
      murmurationSignChanges: murmuration.signChanges,
      murmurationMeanDiff: Number(murmuration.meanNormalizedDiff.toFixed(6)),
    },
    twistRows,
    murmurationSummary: {
      evenCount: murmuration.evenCount,
      oddCount: murmuration.oddCount,
      primesChecked: murmuration.primesChecked,
      first5: murmuration.first5.map(r => ({ p: r.p, normalizedDiff: Number(r.normalizedDiff.toFixed(5)) })),
      last5: murmuration.last5.map(r => ({ p: r.p, normalizedDiff: Number(r.normalizedDiff.toFixed(5)) })),
    },
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(runCampaign13(), null, 2));
}
