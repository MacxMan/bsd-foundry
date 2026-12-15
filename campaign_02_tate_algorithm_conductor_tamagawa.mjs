// Campaign 02: Exact Local Tate's Algorithm, Kodaira Reduction Types, Conductors N(E), and Tamagawa Products

import { CANONICAL_CURVES, analyzeCurve } from "./util_elliptic_exact.mjs";

export function runCampaign02() {
  const rows = [];
  let allPass = true;
  const kodairaSeen = new Set();

  for (const [label, c] of Object.entries(CANONICAL_CURVES)) {
    const info = analyzeCurve(c);
    const conductorOk = info.conductor === c.expectedN;
    const tamagawaPos = info.tamagawaProduct >= 1;
    for (const loc of info.localData) kodairaSeen.add(loc.kodaira);
    const ok = conductorOk && tamagawaPos;
    if (!ok) allPass = false;
    rows.push({
      label,
      conductor: info.conductor,
      expectedN: c.expectedN,
      tamagawaProduct: info.tamagawaProduct,
      localFibers: info.localData.map(d => `${d.p}:${d.kodaira}(f=${d.fp},c=${d.cp})`),
      pass: ok,
    });
  }

  // Also test wild additive Kodaira types at p=2,3 via classic curves:
  // 27a1: y^2 + y = x^3 - 7 (N=27, p=3 -> IV / II/III?) and 32a1 (p=2 -> I1*/III?)
  const extraAdditive = [
    { label: "27a1", ainvs: [0, 0, 1, 0, -7], expectedN: 27 },
    { label: "36a1", ainvs: [0, 0, 0, 0, 1], expectedN: 36 },
    { label: "49a1", ainvs: [1, -1, 0, -2, -1], expectedN: 49 },
  ];
  const additiveRows = [];
  for (const ec of extraAdditive) {
    const info = analyzeCurve(ec);
    for (const loc of info.localData) kodairaSeen.add(loc.kodaira);
    const ok = info.conductor === ec.expectedN;
    if (!ok) allPass = false;
    additiveRows.push({
      label: ec.label,
      conductor: info.conductor,
      expectedN: ec.expectedN,
      tamagawaProduct: info.tamagawaProduct,
      localFibers: info.localData.map(d => `${d.p}:${d.kodaira}(f=${d.fp},c=${d.cp})`),
      pass: ok,
    });
  }

  return {
    campaign: "02_tate_algorithm_conductor_tamagawa",
    status: allPass ? "VERIFIED" : "FAILED",
    metrics: {
      canonicalConductorsExact: rows.filter(r => r.pass).length,
      totalCanonical: rows.length,
      extraAdditiveExact: additiveRows.filter(r => r.pass).length,
      distinctKodairaTypesObserved: [...kodairaSeen].sort(),
    },
    rows,
    additiveRows,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(runCampaign02(), null, 2));
}
