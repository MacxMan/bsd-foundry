// Campaign 14: Live Kill-First Obstruction Witness — Gross-Zagier / Kolyvagin Heegner Point Annihilation on Rank-2 Curve 389a1

import { CANONICAL_CURVES, analyzeCurve } from "./util_elliptic_exact.mjs";
import { computeHeegnerPoint, findHeegnerDiscriminants } from "./util_heegner_gz.mjs";

export function runCampaign14() {
  const c389 = CANONICAL_CURVES["389a1"];
  const info = analyzeCurve(c389);
  const discList = findHeegnerDiscriminants(389, 2); // smallest Heegner discriminants for N=389 (e.g. D = -4, -7)

  const rows = [];
  let maxDistToLattice = 0;
  let allAnnihilated = discList.length === 2;

  for (const D of discList) {
    const res = computeHeegnerPoint(c389, D, { analysis: info, M: 16000 });
    const dist = res.weierstrassPoint.distToLattice;
    maxDistToLattice = Math.max(maxDistToLattice, dist);
    const annihilated = res.weierstrassPoint.inf === true && dist < 1e-11;
    if (!annihilated) allAnnihilated = false;
    rows.push({
      curve: "389a1",
      analyticRank: 2,
      D,
      classNumber: res.classNumber,
      zSumRe: Number(res.zSum.re.toExponential(3)),
      zSumIm: Number(res.zSum.im.toFixed(12)),
      mapsToInfinityIdentity: res.weierstrassPoint.inf,
      distToPeriodLattice: Number(dist.toExponential(3)),
      heegnerAnnihilated: annihilated,
    });
  }

  return {
    campaign: "14_heegner_rank2_annihilation_wall",
    status: allAnnihilated ? "VERIFIED" : "FAILED",
    obstructionFace: "FACE_1_HEEGNER_KOLYVAGIN_ANNIHILATION",
    metrics: {
      curve: "389a1",
      discriminantsTested: rows.length,
      allHeegnerPointsAnnihilatedToIdentity: allAnnihilated,
      maxDistToPeriodLattice: Number(maxDistToLattice.toExponential(3)),
      mechanism: "For rank(E) >= 2, L(E,1) = L'(E,1) = 0 forces L'(E_K,1) = L'(E,1)L(E^D,1) + L(E,1)L'(E^D,1) = 0; by Gross-Zagier h_hat(y_K) = 0, so y_K collapses to torsion (O_inf) and Kolyvagin's Euler system yields zero rank bound.",
    },
    rows,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(runCampaign14(), null, 2));
}
