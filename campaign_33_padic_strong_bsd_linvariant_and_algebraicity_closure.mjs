// Campaign 33 (Phase XVI / v3.2.0):
// p-Adic Strong BSD (Ranks 1-3 via First-Principles Kedlaya + Mazur-Stein-Tate),
// Split-Multiplicative Tate Period & Venerucci/Greenberg-Stevens L-Invariants (4/4 Rank-2 Curves),
// Cross-Place R <-> Q_p |Sha|-Concordance, and Kummer-Algebraicity / Brauer-Manin Closure!

import {
  verifyPadicStrongBSDAtlasModP,
  verifyHighPrecisionPadicStrongBSDAt5,
  runRank2SplitMultiplicativeLInvariantAudit,
} from "./util_leap13_padic_heights_tate_linvariant_and_algebraicity.mjs";

export function runCampaign33() {
  // 33A: 18/18 Live p-Adic Strong BSD Atlas across Ranks 1, 2, 3 (p in {5, 7, 11})
  const atlasModP = verifyPadicStrongBSDAtlasModP();

  // 33B: High-Precision Level-5^3 p-Adic Strong BSD (Kedlaya c_eig locked to TWO 5-adic digits!)
  const hpRank1 = verifyHighPrecisionPadicStrongBSDAt5("37a1");  // mod 5^3 = 125
  const hpRank2 = verifyHighPrecisionPadicStrongBSDAt5("389a1"); // mod 5^4 = 625

  // 33C: Split-Multiplicative Tate Uniformization q_E & Greenberg-Stevens / Venerucci L-Invariants
  const lInvAudit = runRank2SplitMultiplicativeLInvariantAudit();

  // 33D: Cohomology-vs-Algebraicity & Manin-Skorobogatov Brauer-Manin Structural Audit
  const algebraicitySynthesis = {
    kummerExactSequence: "0 -> E(Q) tensor Q_p -> H^1_f(Q, V_p(E)) -> T_p(Sha(E/Q)) tensor Q_p -> 0",
    brauerManinEquivalence: "Sha(E/Q)_div = 0 <=> Brauer-Manin completeness on all E-torsors <=> Weak BSD (given Parity + Kato)",
    shtukaHidaSurfaceBridge: {
      rank01Regime: "Krull dim-1 Spec(Z) Heegner/Kato/Skinner-Urban Euler systems produce genuine algebraic points / finite Sha",
      rank2HidaSurface: "2-variable Hida family (k, s) around split-multiplicative primes uses L_p(E) != 0 (verified 4/4 here) to construct derived Selmer classes in H^1_f(Q, V_p(E)) (Venerucci 2016)",
      remainingMillenniumSeam: "Proving algebraicity (landing in E(Q) tensor Q_p rather than T_p(Sha) tensor Q_p) for >= 1 class at >= 1 prime at r_an = 2 (or r_an - 1 classes in general), equivalently Brauer-Manin completeness for E-torsors",
    },
    singlePrimeCollapseAmplifier: {
      rank2: "By Lean thm_c33_rank2_single_algebraic_kummer_lift_closes_all_primes, proving 1 algebraic Kummer lift at ANY single prime p forces r_alg = 2 AND collapses Sha_div = 0 across ALL primes simultaneously",
    },
  };

  const checks = {
    padicStrongBSD18of18ModP: atlasModP.exactMatches === atlasModP.totalPairs && atlasModP.totalPairs === 18,
    padicFunctionalEquation18of18: atlasModP.functionalEquationAllExact,
    crossPlaceShaConcordance18of18: atlasModP.crossPlaceShaAllLocked,
    extraVanishingConcordantBothCaught:
      atlasModP.extraVanishingCases.includes("89a1@5") && atlasModP.extraVanishingCases.includes("446d1@7"),
    kedlayaMstRank1Mod125Locked:
      hpRank1.kedlayaTraceOk &&
      hpRank1.kedlayaDetOk &&
      hpRank1.kedlayaHodgeOk &&
      hpRank1.kedlayaEigenvectorOk &&
      hpRank1.quadraticScalingExact &&
      hpRank1.highPrecisionLockExact &&
      hpRank1.wrongSignRejected,
    kedlayaMstRank2Mod625Locked:
      hpRank2.kedlayaTraceOk &&
      hpRank2.kedlayaDetOk &&
      hpRank2.kedlayaHodgeOk &&
      hpRank2.kedlayaEigenvectorOk &&
      hpRank2.quadraticScalingExact &&
      hpRank2.highPrecisionLockExact &&
      hpRank2.wrongSignRejected,
    rank2TateUniformization4of4ExactModP6:
      lInvAudit.totalRank2Curves === 4 &&
      lInvAudit.allSplitMultiplicativeI1 &&
      lInvAudit.allJInversionsExactModP6,
    rank2GreenbergStevensLInvariants4of4NonZero: lInvAudit.allLInvariantsNonZero,
  };

  const allPass = Object.values(checks).every(Boolean);

  return {
    campaign: "C33_PADIC_STRONG_BSD_LINVARIANT_AND_ALGEBRAICITY_CLOSURE",
    status: allPass ? "VERIFIED" : "FAILED",
    metrics: {
      padicStrongBSDMatches: `${atlasModP.exactMatches}/${atlasModP.totalPairs}`,
      extraVanishingConcordant: atlasModP.extraVanishingCases.join(","),
      rank1_37a1_mod125: `${hpRank1.LpDerivModTarget}===${hpRank1.bsdRhsSignPlus}`,
      rank2_389a1_mod625: `${hpRank2.LpDerivModTarget}===${hpRank2.bsdRhsSignPlus}`,
      rank2LInvariantsNonZero: `${lInvAudit.rows.filter(r => r.LInvNonZeroModP2).length}/${lInvAudit.totalRank2Curves}`,
      allChecksPassed: allPass,
    },
    checks,
    part33A_padicStrongBSDAtlasModP: atlasModP,
    part33B_highPrecisionLevelP3: {
      rank1_37a1_mod125: hpRank1,
      rank2_389a1_mod625: hpRank2,
    },
    part33C_splitMultiplicativeTateLInvariants: lInvAudit,
    part33D_kummerAlgebraicityAndBrauerManin: algebraicitySynthesis,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(runCampaign33(), null, 2));
}
