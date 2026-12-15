// Campaign 10: Exact 2-Isogeny Descent Over R and Q_p, Selmer Group Bounds, and Live Non-Trivial Sha(E')[2] Hasse-Principle Counterexamples

import { analyzeCurve } from "./util_elliptic_exact.mjs";
import { computeLAt1 } from "./util_lfunction_certified.mjs";
import { runTwoIsogenyDescent } from "./util_selmer_descent.mjs";

export function runCampaign10() {
  const cases = [
    { label: "E_1 (32a1)",  A: 0, B: -1,    expectedRank: 0, expectedBound: 0, expectSha2: false },
    { label: "E_5",         A: 0, B: -25,   expectedRank: 1, expectedBound: 1, expectSha2: false },
    { label: "E_6",         A: 0, B: -36,   expectedRank: 1, expectedBound: 1, expectSha2: false },
    { label: "E_17 (Sha=4)",A: 0, B: -289,  expectedRank: 0, expectedBound: 2, expectSha2: true  },
    { label: "E_34 (r=2)",  A: 0, B: -1156, expectedRank: 2, expectedBound: 2, expectSha2: false },
  ];

  const rows = [];
  let allPass = true;

  for (const tc of cases) {
    const desc = runTwoIsogenyDescent(tc.A, tc.B, tc.label);
    // Cross-check analytic rank via modular L-function on small-conductor cases (E_1, E_5, E_6, E_17)
    let analyticRank = null;
    if (Math.abs(tc.B) <= 289) {
      const curveObj = { label: tc.label, ainvs: [0, tc.A, 0, tc.B, 0] };
      const info = analyzeCurve(curveObj);
      const L = computeLAt1(curveObj, { analysis: info });
      analyticRank = L.analyticRank;
    }
    const hasLiveSha2 = desc.shaWitnessesPhi.length > 0 || desc.shaWitnessesPhiHat.length > 0;
    const sha2DimInferred = desc.rankPlusSha2Bound - tc.expectedRank;
    const ok =
      desc.groupAxiomsVerified &&
      desc.rankPlusSha2Bound === tc.expectedBound &&
      (analyticRank === null || analyticRank === tc.expectedRank) &&
      (tc.expectSha2 ? (sha2DimInferred === 2 && hasLiveSha2) : sha2DimInferred === 0);

    if (!ok) allPass = false;
    rows.push({
      label: tc.label,
      equation: `y^2 = x^3 + ${tc.B}x`,
      dimSelPhi: desc.selPhi.dim,
      dimSelPhiHat: desc.selPhiHat.dim,
      rankPlusSha2Bound: desc.rankPlusSha2Bound,
      expectedRank: tc.expectedRank,
      analyticRank,
      inferredDimSha2: sha2DimInferred,
      hasseFailureQuarticWitnessesPhiHat: desc.shaWitnessesPhiHat,
      selmerPowerOf2Axioms: desc.groupAxiomsVerified,
      pass: ok,
    });
  }

  return {
    campaign: "10_two_isogeny_selmer_sha2",
    status: allPass ? "VERIFIED" : "FAILED",
    metrics: {
      curvesVerified: rows.filter(r => r.pass).length,
      totalCurves: rows.length,
      liveHasseCounterexamplesOnE17: rows.find(r => r.label.startsWith("E_17"))?.hasseFailureQuarticWitnessesPhiHat || [],
    },
    rows,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(runCampaign10(), null, 2));
}
