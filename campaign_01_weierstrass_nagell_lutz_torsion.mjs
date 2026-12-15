// Campaign 01: Exact BigInt Weierstrass Group Law & Mazur Torsion Classification (Nagell-Lutz + Good-Prime Injection)

import {
  CANONICAL_CURVES,
  O_INF,
  addPoints,
  computeTorsionSubgroup,
  curveInvariants,
  isOnCurve,
  makePoint,
  mulPoint,
  negPoint,
  pointEq,
} from "./util_elliptic_exact.mjs";

export function runCampaign01() {
  const expectedTorsion = {
    "11a1":   { order: 5, structure: "Z/5Z" },
    "14a1":   { order: 6, structure: "Z/6Z" },
    "15a1":   { order: 8, structure: "Z/2Z x Z/4Z" },
    "32a1":   { order: 4, structure: "Z/2Z x Z/2Z" },
    "37b1":   { order: 3, structure: "Z/3Z" },
    "571a1":  { order: 1, structure: "Z/1Z" },
    "681b1":  { order: 4, structure: "Z/2Z x Z/2Z" },
    "960d1":  { order: 2, structure: "Z/2Z" },
    "1058d1": { order: 1, structure: "Z/1Z" },
    "37a1":   { order: 1, structure: "Z/1Z" },
    "91b1":   { order: 3, structure: "Z/3Z" },
    "389a1":  { order: 1, structure: "Z/1Z" },
    "5077a1": { order: 1, structure: "Z/1Z" },
  };

  // Extra Mazur torsion benchmark curves via Kubert Tate normal form: Z/7Z (N=26) and Z/9Z (N=54)
  const mazurShowcase = [
    { label: "26b1_Z7", ainvs: [-1, -4, -4, 0, 0], expectedOrder: 7, expectedStruct: "Z/7Z" },
    { label: "54b3_Z9", ainvs: [3, 6, 6, 0, 0], expectedOrder: 9, expectedStruct: "Z/9Z" },
  ];

  const rows = [];
  let allPass = true;

  for (const [label, exp] of Object.entries(expectedTorsion)) {
    const c = CANONICAL_CURVES[label];
    const inv = curveInvariants(c.ainvs);
    const t = computeTorsionSubgroup(c);
    // Verify group closure and inverse law on every torsion point
    let groupLawsOk = inv.delta !== 0n;
    for (const P of t.points) {
      if (!isOnCurve(c, P)) groupLawsOk = false;
      if (!pointEq(addPoints(c, P, negPoint(c, P)), O_INF)) groupLawsOk = false;
      if (!pointEq(mulPoint(c, t.order, P), O_INF)) groupLawsOk = false;
    }
    const ok = t.order === exp.order && t.structure === exp.structure && groupLawsOk;
    if (!ok) allPass = false;
    rows.push({
      label,
      deltaBits: inv.delta < 0n ? (-inv.delta).toString(2).length : inv.delta.toString(2).length,
      torsionOrder: t.order,
      expectedOrder: exp.order,
      structure: t.structure,
      groupLawsOk,
      pass: ok,
    });
  }

  // Test associativity & commutativity on Rank-3 curve 5077a1 with its 3 independent generators P, Q, R
  const c5077 = CANONICAL_CURVES["5077a1"];
  const [P, Q, R] = c5077.gens.map(([x, y]) => makePoint(x, y));
  const lhsAssoc = addPoints(c5077, addPoints(c5077, P, Q), R);
  const rhsAssoc = addPoints(c5077, P, addPoints(c5077, Q, R));
  const commOk = pointEq(addPoints(c5077, P, Q), addPoints(c5077, Q, P));
  const assocOk = pointEq(lhsAssoc, rhsAssoc) && isOnCurve(c5077, lhsAssoc);
  const distribOk = pointEq(mulPoint(c5077, 5, addPoints(c5077, P, Q)), addPoints(c5077, mulPoint(c5077, 5, P), mulPoint(c5077, 5, Q)));
  if (!commOk || !assocOk || !distribOk) allPass = false;

  // Check Mazur showcase curves
  const mazurRows = [];
  for (const mc of mazurShowcase) {
    const t = computeTorsionSubgroup(mc);
    const ok = t.order === mc.expectedOrder && t.structure === mc.expectedStruct;
    if (!ok) allPass = false;
    mazurRows.push({ label: mc.label, order: t.order, structure: t.structure, pass: ok });
  }

  return {
    campaign: "01_weierstrass_nagell_lutz_torsion",
    status: allPass ? "VERIFIED" : "FAILED",
    metrics: {
      curvesVerified: rows.filter(r => r.pass).length,
      totalCurves: rows.length,
      mazurExtraVerified: mazurRows.filter(r => r.pass).length,
      groupLaw5077a1: { commOk, assocOk, distribOk },
    },
    rows,
    mazurRows,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(runCampaign01(), null, 2));
}
