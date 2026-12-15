// Campaign 25 (Phase IX): Red-Team Debunker Hardening —
//   Live Sha[2] Impersonation Kill on Rank-0 571a1 (PHASE9-KILL-1),
//   Exact Gram / Cauchy-Binet Quadratic Factorization (Ranks 2 & 3),
//   and 3-Tier Debunker-Proof Exit Architecture (Tier A Selmer Pinch vs Tier B Full BSD).

import {
  verifyShaImpersonationAndPrimeEscape,
  verifyGramCauchyBinetFactorization,
  buildDebunkerProofBlockerAudit,
} from "./util_leap8_sha_impersonation_gram_hardening.mjs";

export function runCampaign25() {
  const shaKill = verifyShaImpersonationAndPrimeEscape();
  const gram = verifyGramCauchyBinetFactorization();
  const audit = buildDebunkerProofBlockerAudit();

  const verified = shaKill.verified && gram.allExactOverZ;

  return {
    campaign: "25_debunker_hardening_sha_impersonation_gram",
    status: verified ? "VERIFIED" : "FAILED",
    metrics: {
      phase9Kill1Curve: shaKill.curve,
      phase9Kill1Rank: shaKill.trueMordellWeilRank,
      phase9Kill1Sha: shaKill.trueShaOrder,
      phase9Kill1ExactSel2Matches: shaKill.exactSel2Matches,
      phase9Kill1NonZero2Faces: shaKill.nonZero2FacesWithZeroRationalPoints,
      phase9Kill1MaxMod2Err: shaKill.maxMod2Err,
      phase9Kill1Mod3EscapeDelta0: shaKill.primeEscapeMod3.delta0Mod3,
      phase9Kill1Mod3EscapeErr: shaKill.primeEscapeMod3.algErr,
      gramCauchyBinetAllExactOverZ: gram.allExactOverZ,
      rank3GramDetZ: gram.case3x3.detGram3Z,
      selfImposedBlockersEliminated: audit.selfImposedBlockersEliminated.length,
      genuineFullBSDBridges: audit.genuinePinnedExitLemmas.tierB_FullUniversalRankGe2BSD.length,
    },
    details: {
      shaImpersonationKill: shaKill,
      gramCauchyBinet: gram,
      debunkerProofAudit: audit,
    },
  };
}
