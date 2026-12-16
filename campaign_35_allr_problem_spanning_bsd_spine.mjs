// ============================================================================
// Campaign 35 (Phase XVIII): All-r Problem-Spanning BSD Spine
//   Part 35A: All-r Prime-Only Weil-Mestre Rank-Peeling & MUSIC Zero-Synthesis
//             Atlas across Ranks 0, 1, 2, 3, 4 (10 curves, 0 L-series calls)
//   Part 35B: Connes Absorption-Sign Outer-Shell Conspiracy & 2D Non-Commuting
//             Additive-Heat x Multiplicative-Prime Holonomy (RH C14/C17 twin)
//   Part 35C: Emission-Sign Neron-Tate Schur Ladder, Rank-4 Strong BSD Lock
//             (234446a1) & All-r Non-Degenerate BigInt p-Adic Regulators
//   Part 35D: Two-Form Nekovar-vs-Neron-Tate Block-Schur Spine & 2D Visibility
//             Energy Conservation on E_17 x E_34 -> Jac(C_{17,34})
//   Part 35E: Unified All-r Spine Status & Open Obligation OBL-BSD-ALL-R
// ============================================================================

import {
  runAllRankWeilMestreAtlas,
  runAbsorptionConspiracyAnd2DHolonomy,
  runEmissionSchurLadderAndRank4StrongBSD,
  runVisibilityConservationAndBlockSchurSpine,
} from "./util_leap15_allr_problem_spanning_bsd_spine.mjs";

export function runCampaign35() {
  const part35A = runAllRankWeilMestreAtlas();
  const part35B = runAbsorptionConspiracyAnd2DHolonomy();
  const part35C = runEmissionSchurLadderAndRank4StrongBSD();
  const part35D = runVisibilityConservationAndBlockSchurSpine(part35A.opsByLabel);

  // Strip internal operator caches from canonical JSON payload
  const { opsByLabel: _dropOps, ...part35AClean } = part35A;

  const passed =
    part35AClean.allRanksLocked &&
    part35AClean.allZerosCertified &&
    part35B.allVerified &&
    part35C.allLaddersPositiveDefinite &&
    part35C.rank4StrongBSD.strongBSDLocked &&
    part35C.allPadicNonDegenerateAndInvariant &&
    part35D.verified;

  return {
    campaign: "C35_ALLR_PROBLEM_SPANNING_BSD_SPINE",
    status: passed ? "VERIFIED" : "FAILED",
    frontierStatus: "OPEN_FRONTIER_NOT_CLAIMED_CLOSED",
    metrics: {
      weilMestreCurvesLocked: part35AClean.atlas.filter((a) => a.rankLocked).length,
      weilMestreTotalCurves: part35AClean.totalCurves,
      primeOnlyZerosCertified: part35AClean.zeroSynthesis.filter((z) => z.signChangeCertified).length,
      holonomy2DVerified: part35B.allVerified,
      rank4StrongBSDSha: part35C.rank4StrongBSD.shaAnalytic,
      allRankPadicInvariant: part35C.allPadicNonDegenerateAndInvariant,
      visibilityProductErr: part35D.productConservation.absErr,
    },
    part35A_allRankWeilMestreAtlas: part35AClean,
    part35B_absorptionConspiracyAnd2DHolonomy: part35B,
    part35C_emissionSchurLadderAndRank4StrongBSD: part35C,
    part35D_visibilityConservationAndBlockSchurSpine: part35D,
    part35E_millenniumBoundary: {
      collapsedStaircase:
        "Replaces rank-by-rank Depth-n polylogarithm room escalation with one rank-independent balanced operator system spanning Ranks 0, 1, 2, 3, 4.",
      exactRemainingObligation: "OBL-BSD-ALL-R",
      obligationEquation: "rank(H_Nek^(p)) - rank(H_NT) = dim(T_p Sha otimes Q_p) = 0",
      frontierStatus: "OPEN_FRONTIER_NOT_CLAIMED_CLOSED",
    },
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const t0 = Date.now();
  const res = runCampaign35();
  const ms = Date.now() - t0;
  console.log(
    JSON.stringify(
      {
        campaign: res.campaign,
        status: res.status,
        elapsedMs: ms,
        part35A_summary: {
          totalCurves: res.part35A_allRankWeilMestreAtlas.totalCurves,
          allRanksLocked: res.part35A_allRankWeilMestreAtlas.allRanksLocked,
          allZerosCertified: res.part35A_allRankWeilMestreAtlas.allZerosCertified,
          atlas: res.part35A_allRankWeilMestreAtlas.atlas.map((a) => ({
            label: a.label,
            r: a.expectedRank,
            rMestre: a.rMestre,
            locked: a.rankLocked,
          })),
          zeros: res.part35A_allRankWeilMestreAtlas.zeroSynthesis,
        },
        part35B_allVerified: res.part35B_absorptionConspiracyAnd2DHolonomy.allVerified,
        part35C_rank4StrongBSD: res.part35C_emissionSchurLadderAndRank4StrongBSD.rank4StrongBSD,
        part35C_padicOk: res.part35C_emissionSchurLadderAndRank4StrongBSD.allPadicNonDegenerateAndInvariant,
        part35D_verified: res.part35D_visibilityConservationAndBlockSchurSpine.verified,
        part35D_product: res.part35D_visibilityConservationAndBlockSchurSpine.productConservation,
      },
      null,
      2
    )
  );
  if (res.status !== "VERIFIED") process.exit(1);
}
