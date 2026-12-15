// Campaign 20 (Frontier Leap 4): Yun-Zhang Multi-Legged Shtuka Arithmetic Proxy (r-Fold Mellin-Gram Pairing across r=0,1,2,3)
// & 4-Leap Orthogonal Spine Collapse onto the Derived p-adic Regulator & Kolyvagin Spine!

import { runMultiLeggedShtukaProxy } from "./util_leap4_shtuka_spine_collapse.mjs";

export function runCampaign20() {
  const res = runMultiLeggedShtukaProxy();

  const allPass =
    res.allPassed &&
    res.rows.length === 7 &&
    res.maxRelErr < 1e-11;

  return {
    campaign: "20_leap4_shtuka_proxy_and_spine_collapse",
    status: allPass ? "VERIFIED" : "FAILED",
    leap: "LEAP_4_MULTI_LEGGED_SHTUKA_PROXY_AND_SPINE_COLLAPSE",
    metrics: {
      legsCovered: [0, 1, 2, 3],
      curvesVerified: res.rows.filter(r => r.pass).length,
      totalCurves: res.rows.length,
      maxMellinGramRelErr: res.maxRelErr,
      collapsedSpine: res.spineCollapse.collapsedSpineName,
      minimalSufficientTargetCount: res.spineCollapse.minimalSufficientClosureTargetsForGeneralRankGe2.length,
    },
    rows: res.rows,
    spineCollapse: res.spineCollapse,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(runCampaign20(), null, 2));
}
