// Campaign 11: Sato-Tate Semicircle Equidistribution (Non-CM) vs CM 50% Supersingular Atom & Hasse Bound

import { CANONICAL_CURVES } from "./util_elliptic_exact.mjs";
import { computeSatoTateMoments } from "./util_sato_tate_murmurations.mjs";

export function runCampaign11() {
  const targets = [
    { label: "11a1", expectCM: false },
    { label: "37a1", expectCM: false },
    { label: "389a1", expectCM: false },
    { label: "5077a1", expectCM: false },
    { label: "32a1", expectCM: true },
  ];

  const rows = [];
  let totalHasseViolations = 0;
  let allPass = true;

  for (const t of targets) {
    const res = computeSatoTateMoments(CANONICAL_CURVES[t.label], 3000);
    totalHasseViolations += res.hasseViolations;
    const cmMatch = res.classifiedCM === t.expectCM;
    const hasseOk = res.hasseViolations === 0;
    const zeroAtomOk = t.expectCM ? (res.moments.zeroFraction > 0.45 && res.moments.zeroFraction < 0.55) : (res.moments.zeroFraction < 0.08);
    const ok = cmMatch && hasseOk && zeroAtomOk;
    if (!ok) allPass = false;
    rows.push({
      label: t.label,
      primesUsed: res.primesUsed,
      hasseViolations: res.hasseViolations,
      m2: Number(res.moments.m2.toFixed(5)),
      m4: Number(res.moments.m4.toFixed(5)),
      m6: Number(res.moments.m6.toFixed(5)),
      zeroFraction: Number(res.moments.zeroFraction.toFixed(5)),
      classifiedCM: res.classifiedCM,
      expectedCM: t.expectCM,
      pass: ok,
    });
  }

  return {
    campaign: "11_sato_tate_cm_equidistribution",
    status: allPass ? "VERIFIED" : "FAILED",
    metrics: {
      curvesVerified: rows.filter(r => r.pass).length,
      totalHasseViolations,
      nonCMTargetCatalanM4: 0.125,
      cmTargetM4: 0.1875,
      cmTargetSupersingularAtom: 0.5,
    },
    rows,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(runCampaign11(), null, 2));
}
