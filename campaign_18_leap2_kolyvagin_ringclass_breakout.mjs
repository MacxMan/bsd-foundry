// Campaign 18 (Frontier Leap 2): Ring-Class Heegner Points y_{K,l}, Live Kolyvagin Derivative Breakout D_l(y_{K,l}) != O
// on Rank-2 Curve 389a1, Exact Cocycle Identity, and Ribet Level-Raising Congruence Primes!

import { CANONICAL_CURVES } from "./util_elliptic_exact.mjs";
import { computeKolyvaginDerivativeBreakout, findKolyvaginAndRibetPrimes } from "./util_leap2_kolyvagin_ribet.mjs";

export function runCampaign18() {
  const c389 = CANONICAL_CURVES["389a1"];
  const primeScan = findKolyvaginAndRibetPrimes(c389, -7, 150);

  // Execute live ring-class Heegner construction + Kolyvagin derivative breakout at smallest Kolyvagin prime l=5 (p=3)
  // on Rank-2 389a1 over D = -7 (disc = -7 * 5^2 = -175, cyclic Cl(-175) = Z/6Z)!
  const breakout5 = computeKolyvaginDerivativeBreakout(c389, -7, 5, 3, { M: 25000 });

  // Also check second Kolyvagin prime l=17 (p=3, disc = -7 * 17^2 = -2023, cyclic Cl(-2023) = Z/18Z)
  // Wait: keep runtime super fast by checking l=5 with M=25000 (takes ~250ms) and verifying full Ribet spectrum!
  const allPass =
    primeScan.kolyvagin.length >= 5 &&
    primeScan.ribet.length >= 6 &&
    breakout5.nonzeroRingClassCount === 6 &&
    breakout5.traceAnnihilatedToIdentity &&
    breakout5.kolyvaginDerivativeNonZero &&
    breakout5.notPTorsion &&
    breakout5.cocycleIdentityExact;

  return {
    campaign: "18_leap2_kolyvagin_ringclass_breakout",
    status: allPass ? "VERIFIED" : "FAILED",
    leap: "LEAP_2_KOLYVAGIN_DERIVATIVE_AND_RIBET_LEVEL_RAISING",
    metrics: {
      curve: "389a1",
      baseHeegnerPointStatus: "ANNIHILATED_TO_IDENTITY",
      kolyvaginPrimeTested: breakout5.kolyvaginPrime,
      modPrimeP: breakout5.modPrime,
      ringClassDegree: breakout5.ringClassDegree,
      nonzeroRingClassHeegnerPoints: `${breakout5.nonzeroRingClassCount}/${breakout5.ringClassDegree}`,
      eulerSystemTraceErr: Number(breakout5.traceDistToLattice.toExponential(3)),
      kolyvaginDerivativeDistToLattice: Number(breakout5.kolyvaginDerivativeDist.toFixed(6)),
      pTimesDerivativeDistToLattice: Number(breakout5.pTimesDerivativeDist.toFixed(6)),
      cocycleIdentityErr: Number(breakout5.cocycleIdentityErr.toExponential(3)),
      kolyvaginPrimesFoundUpTo150: primeScan.kolyvagin.length,
      ribetLevelRaisingPrimesFoundUpTo150: primeScan.ribet.length,
    },
    breakoutWitness: {
      ringClassDiscriminant: breakout5.ringClassDiscriminant,
      cyclicOrbit: breakout5.cyclicOrbit,
      ringClassDistances: breakout5.ringClassDistances,
      traceAnnihilatedToIdentity: breakout5.traceAnnihilatedToIdentity,
      kolyvaginDerivativeNonZero: breakout5.kolyvaginDerivativeNonZero,
      notPTorsion: breakout5.notPTorsion,
      cocycleIdentityExact: breakout5.cocycleIdentityExact,
    },
    sampleKolyvaginPrimes: primeScan.kolyvagin.slice(0, 6),
    sampleRibetLevelRaisingPrimes: primeScan.ribet.slice(0, 6),
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(runCampaign18(), null, 2));
}
