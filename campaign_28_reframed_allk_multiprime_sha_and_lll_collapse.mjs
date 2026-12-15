// Campaign 28 (Phase XII — Reframing & Breaking Worker Framing Traps on L1, L2, and L3):
//   1. L1 Reframing: Universal All-k Schatten-S_{2k} Moment Tower (k = 1, 2, 3 -> R_4, R_6, R_8)
//      + exact p-adic sublattice valuation v_p(gcd(w_E)) across 20 (curve, p) pairs.
//   2. L2 Reframing: Multi-Prime Kurihara Intersection Kills Single-Prime Sha Impersonation
//      across ALL 3 Sha-staircase curves (571a1 |Sha|=4, 681b1 |Sha|=9, 1058d1 |Sha|=25 -> min_p = 0)
//      while preserving exact Rank 2 (389a1) & Rank 3 (5077a1) across coprime primes!
//   3. L3 Reframing: Cholesky + LLL Lattice Reduction on all 5 blindly-bootstrapped higher-rank bases
//      + Unconditional |Sha| >= 1 Minkowski box monotonicity & exact square |Sha| in {4, 9, 25} readout.

import { pathToFileURL } from "node:url";
import {
  runReframedL1AllKMomentTower,
  runReframedL2MultiPrimeKuriharaIntersection,
  runReframedL3UnconditionalShaAndLLL,
} from "./util_leap11_reframed_allk_multiprime_lll_engine.mjs";

export function runCampaign28() {
  const l1 = runReframedL1AllKMomentTower();
  const l2 = runReframedL2MultiPrimeKuriharaIntersection();
  const l3 = runReframedL3UnconditionalShaAndLLL();

  const verified = l1.verified && l2.verified && l3.verified;

  return {
    campaign: "28_reframed_allk_multiprime_sha_and_lll_collapse",
    status: verified ? "VERIFIED" : "FAILED",
    metrics: {
      l1AllKTested: l1.totalTested,
      l1AllKCertified: l1.certifiedAllKCount,
      l1MonotoneTightened: l1.strictlyMonotoneCount,
      l1_389a1_p19_R4Hi: l1.witness389a1P19.r4Hi,
      l1_389a1_p19_R6Hi: l1.witness389a1P19.r6Hi,
      l1_389a1_p19_R8Hi: l1.witness389a1P19.r8Hi,
      l1_11a1_p5_vpSublattice: l1.negControl11a1P5.vpSublatticeGcd,
      l1_11a1_p5_R8Hi: l1.negControl11a1P5.r8Hi,
      l2ShaImpostorsKilled: l2.impostorsKilledCount,
      l2HigherRankPositivesPreserved: l2.positivesPreservedCount,
      l3LllBasesCertified: l3.lllBasisCount,
      l3MaxOrthogonalityDefect: l3.maxOrthogonalityDefect,
      l3MaxRegulatorRelErr: l3.maxRegulatorRelErr,
      l3ShaStaircaseVerified: l3.shaStaircaseVerifiedCount,
    },
    details: {
      l1AllKMomentTower: l1,
      l2MultiPrimeKuriharaIntersection: l2,
      l3UnconditionalShaAndLLL: l3,
    },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const res = runCampaign28();
  console.log(JSON.stringify(res, null, 2));
  process.exit(res.status === "VERIFIED" ? 0 : 1);
}
