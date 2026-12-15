// Campaign 15: 6-Target Kill-First Adversarial Self-Falsification Ledger
// Empirically falsifies six naive shortcuts and heuristics toward BSD so zero false proofs can survive.

import { CANONICAL_CURVES, analyzeCurve } from "./util_elliptic_exact.mjs";
import { computeApPrime, computeLAt1, sievePrimes } from "./util_lfunction_certified.mjs";
import { computeRealPeriodAGM } from "./util_heights_regulator.mjs";
import { runTwoIsogenyDescent } from "./util_selmer_descent.mjs";
import { computeHeegnerPoint } from "./util_heegner_gz.mjs";

export function runCampaign15() {
  const kills = [];

  // KILL-1: Naive Euler product at s = 1 outside half-plane Re(s) > 3/2 fails to converge cleanly to L(E, 1)
  {
    const c = CANONICAL_CURVES["11a1"];
    const info = analyzeCurve(c);
    const exactL = computeLAt1(c, { analysis: info }).leadingCoeff;
    const primes = sievePrimes(1000);
    let prod = 1.0;
    const partials = [];
    for (const p of primes) {
      const ap = computeApPrime(c.ainvs, p, info.badAp);
      const factor = info.conductor % p === 0 ? 1 / (1 - ap / p) : 1 / (1 - ap / p + 1 / p);
      prod *= factor;
      if (p === 97 || p === 499 || p === 997) partials.push({ p, naiveProd: Number(prod.toFixed(6)), absErr: Number(Math.abs(prod - exactL).toFixed(6)) });
    }
    const err997 = Math.abs(prod - exactL);
    kills.push({
      id: "KILL-1",
      target: "Naive Euler product at s=1 (outside Re(s) > 3/2)",
      killed: err997 > 0.005,
      evidence: { exactL1: Number(exactL.toFixed(9)), naiveProductAt997: Number(prod.toFixed(6)), absErr: Number(err997.toFixed(6)), partials },
    });
  }

  // KILL-2: Omitting Tamagawa product (prod c_p) or real-component count (c_infty) destroys Strong BSD integrality/squareness
  {
    const c15 = CANONICAL_CURVES["15a1"]; // prod c_p = 8, c_infty = 2
    const info15 = analyzeCurve(c15);
    const omega15 = computeRealPeriodAGM(c15.ainvs);
    const L15 = computeLAt1(c15, { analysis: info15 }).leadingCoeff;
    const exactSha = (L15 * info15.torsionOrder * info15.torsionOrder) / (omega15.OmegaE * info15.tamagawaProduct);
    const noTamagawaSha = (L15 * info15.torsionOrder * info15.torsionOrder) / omega15.OmegaE; // = 8 (NOT a square!)
    const noRealCompSha = (L15 * info15.torsionOrder * info15.torsionOrder) / (omega15.omega1 * info15.tamagawaProduct); // = 2 (NOT a square!)
    kills.push({
      id: "KILL-2",
      target: "Omitting Tamagawa factors or real-component count c_infty",
      killed: Math.abs(exactSha - 1) < 1e-12 && Math.abs(noTamagawaSha - 8) < 1e-10 && Math.abs(noRealCompSha - 2) < 1e-10,
      evidence: {
        curve: "15a1",
        exactSha: Number(exactSha.toFixed(9)),
        withoutTamagawa_NonSquare: Number(noTamagawaSha.toFixed(9)),
        withoutRealComponents_NonSquare: Number(noRealCompSha.toFixed(9)),
      },
    });
  }

  // KILL-3: Confusing 2-Selmer rank bound with actual Mordell-Weil rank fails on E_17 (rank 0, dim Sel bound = 2, |Sha[2]| = 4)
  {
    const desc17 = runTwoIsogenyDescent(0, -289, "E_17");
    const c17 = { label: "E_17", ainvs: [0, 0, 0, -289, 0] };
    const L17 = computeLAt1(c17);
    kills.push({
      id: "KILL-3",
      target: "Equating 2-Selmer bound with Mordell-Weil rank",
      killed: desc17.rankPlusSha2Bound === 2 && L17.analyticRank === 0,
      evidence: {
        curve: "E_17: y^2 = x^3 - 289x",
        selmerRankPlusSha2Bound: desc17.rankPlusSha2Bound,
        trueAnalyticRank: L17.analyticRank,
        gapExplainedBySha2: desc17.rankPlusSha2Bound - L17.analyticRank,
      },
    });
  }

  // KILL-4: Extrapolating Gross-Zagier / Kolyvagin Heegner Euler system to Rank >= 2 fails identically
  {
    const c389 = CANONICAL_CURVES["389a1"];
    const h = computeHeegnerPoint(c389, -4, { M: 12000 });
    kills.push({
      id: "KILL-4",
      target: "Applying Heegner / Kolyvagin Euler system to Rank >= 2 curves",
      killed: h.weierstrassPoint.inf === true && h.weierstrassPoint.distToLattice < 1e-11,
      evidence: {
        curve: "389a1 (Rank 2)",
        heegnerDiscriminant: -4,
        heegnerPointIsIdentity: h.weierstrassPoint.inf,
        distToLattice: Number(h.weierstrassPoint.distToLattice.toExponential(3)),
      },
    });
  }

  // KILL-5: Local-to-global Hasse principle fails for genus-1 homogeneous spaces (explicit quartic C_17 on E'_17)
  {
    const desc17 = runTwoIsogenyDescent(0, -289, "E_17");
    const c17Quartic = desc17.selPhiHat.elements.find(e => e.d === 17);
    kills.push({
      id: "KILL-5",
      target: "Local-to-global Hasse principle for genus-1 torsors",
      killed: Boolean(c17Quartic && !c17Quartic.hasSmallGlobalPoint),
      evidence: {
        quartic: "w^2 = 17 z^4 + 68 t^4 (dual homogeneous space of E_17)",
        everywhereLocallySolvable: Boolean(c17Quartic),
        hasSmallGlobalRationalPoint: c17Quartic ? c17Quartic.hasSmallGlobalPoint : null,
        totalNonTrivialSha2Torsors: desc17.shaWitnessesPhiHat.length,
      },
    });
  }

  // KILL-6: Truncating L(E, 1) without certified tail bound misclassifies conductor-5077 rank-3 curves
  {
    const c5077 = CANONICAL_CURVES["5077a1"];
    const info5077 = analyzeCurve(c5077);
    const starved = computeLAt1(c5077, { analysis: info5077, M: 30 });
    const certified = computeLAt1(c5077, { analysis: info5077 });
    kills.push({
      id: "KILL-6",
      target: "Unbounded finite truncation of modular L-series (M=30 on N=5077)",
      killed: starved.modularityErr > 0.05 && certified.modularityErr < 1e-10,
      evidence: {
        curve: "5077a1 (N=5077, Rank 3)",
        starvedM: 30,
        starvedModularityErr: Number(starved.modularityErr.toExponential(3)),
        starvedL1Spurious: Number(Math.abs(starved.L1).toExponential(3)),
        certifiedM: certified.termsUsed,
        certifiedModularityErr: Number(certified.modularityErr.toExponential(3)),
        certifiedL1NearZero: Number(Math.abs(certified.L1).toExponential(3)),
      },
    });
  }

  const allKilled = kills.every(k => k.killed);
  return {
    campaign: "15_kill_first_obstruction_ledger",
    status: allKilled ? "VERIFIED" : "FAILED",
    metrics: {
      targetsKilled: kills.filter(k => k.killed).length,
      totalTargets: kills.length,
    },
    kills,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(runCampaign15(), null, 2));
}
