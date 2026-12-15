// Campaign 12: Tunnell's Congruent Number Criterion (n <= 160) & Exact Arbitrary-Precision BigInt Verification of Zagier's 95-Digit Point on E_157

import { isSquarefree, tunnellCriterion, verifyZagier157Exact } from "./util_sato_tate_murmurations.mjs";

export function runCampaign12() {
  const knownSmallCongruent = new Set([5, 6, 7, 13, 14, 15, 21, 22, 23, 29, 30, 31, 34, 37, 38, 39, 41, 46, 47, 53, 55, 61, 62, 65, 69, 70, 71, 77, 78, 79, 85, 86, 87, 93, 94, 95, 101, 102, 103, 109, 110, 111, 118, 119, 125, 126, 127, 133, 134, 135, 137, 138, 141, 142, 143, 145, 149, 151, 154, 157, 158, 159]);
  // Note: 125, 126 are not squarefree; restrict comparison strictly to squarefree integers 1..160!
  const squarefreeList = [];
  let mod567ForcedCount = 0;
  let mod567AllPredicted = true;
  let mod123CongruentFound = [];
  let matchesKnown = 0;
  let totalChecked = 0;

  for (let n = 1; n <= 160; n++) {
    if (!isSquarefree(n)) continue;
    totalChecked++;
    const tc = tunnellCriterion(n);
    squarefreeList.push(tc);
    const mod8 = n % 8;
    if (mod8 === 5 || mod8 === 6 || mod8 === 7) {
      mod567ForcedCount++;
      if (!tc.tunnellPredictsCongruent) mod567AllPredicted = false;
    } else if (tc.tunnellPredictsCongruent) {
      mod123CongruentFound.push(n);
    }
    const isKnown = knownSmallCongruent.has(n);
    if (tc.tunnellPredictsCongruent === isKnown) matchesKnown++;
  }

  // Exact BigInt verification of Zagier's famous minimal rational right triangle for n = 157
  // (and canonical map onto E_157: y^2 = x^3 - 157^2 x)!
  const zagier = verifyZagier157Exact();

  // Check parity law: for n = 5, 6, 7 mod 8, root number w(E_n) = -1, so Tunnell ALWAYS gives A = 2B!
  // For n = 1, 2, 3 mod 8, rank >= 2 congruent numbers (like 34, 41, 65, 137, 138, 145, 154) are caught by Tunnell!
  const rank2ExamplesCaught = [34, 41, 65, 137, 138, 145, 154].every(n => mod123CongruentFound.includes(n));
  const nonCongruentExamplesOk = [1, 2, 3, 10, 11, 17, 19, 26, 33, 35].every(n => {
    const r = squarefreeList.find(x => x.n === n);
    return r && !r.tunnellPredictsCongruent;
  });

  const allPass =
    mod567AllPredicted &&
    rank2ExamplesCaught &&
    nonCongruentExamplesOk &&
    zagier.areaExact157 &&
    zagier.pythagorasExact &&
    zagier.onCurveExact &&
    zagier.xNumDigits === 95 &&
    zagier.yNumDigits === 142;

  return {
    campaign: "12_tunnell_congruent_zagier157",
    status: allPass ? "VERIFIED" : "FAILED",
    metrics: {
      squarefreeCheckedUpTo160: totalChecked,
      tunnellCongruentCount: squarefreeList.filter(r => r.tunnellPredictsCongruent).length,
      mod567ParityCount: mod567ForcedCount,
      mod567AllPredictedByTunnell: mod567AllPredicted,
      rank2EvenParityCongruentFound: mod123CongruentFound,
      knownTableAgreement: `${matchesKnown}/${totalChecked}`,
    },
    zagier157Witness: zagier,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(runCampaign12(), null, 2));
}
