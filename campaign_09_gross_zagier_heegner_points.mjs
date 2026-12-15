// Campaign 09: Live Gross-Zagier Heegner Point Modular Parametrization on 37a1 Across D in {-3, -4, -7, -11}

import { CANONICAL_CURVES, analyzeCurve, makePoint } from "./util_elliptic_exact.mjs";
import { canonicalHeightBSD } from "./util_heights_regulator.mjs";
import { computeHeegnerPoint, findHeegnerDiscriminants } from "./util_heegner_gz.mjs";

export function runCampaign09() {
  const c = CANONICAL_CURVES["37a1"];
  const info = analyzeCurve(c);
  const Pgen = makePoint(0, 0);
  const hGen = canonicalHeightBSD(c, Pgen, info);
  const discList = findHeegnerDiscriminants(37, 4); // [-3, -4, -7, -11]

  const rows = [];
  let maxCoordErr = 0;
  let allPass = discList.length === 4;

  for (const D of discList) {
    const res = computeHeegnerPoint(c, D, { analysis: info, M: 5000 });
    const rec = res.recognizedPoint;
    if (!rec) {
      allPass = false;
      rows.push({ D, recognized: false, pass: false });
      continue;
    }
    const indexRatio = rec.canonicalHeight / hGen;
    const indexInt = Math.round(Math.sqrt(indexRatio));
    const heightSquareErr = Math.abs(indexRatio - indexInt * indexInt);
    const coordErr = Math.max(rec.xErr, rec.yErr);
    maxCoordErr = Math.max(maxCoordErr, coordErr);
    const ok = coordErr < 1e-12 && heightSquareErr < 1e-12 && indexInt >= 1;
    if (!ok) allPass = false;
    rows.push({
      D,
      classNumber: res.classNumber,
      recoveredPoint: `(${rec.x}, ${rec.y})`,
      multipleOfGenerator: indexInt,
      canonicalHeight: Number(rec.canonicalHeight.toFixed(12)),
      heightRatioToGen: Number(indexRatio.toFixed(10)),
      coordErr: Number(coordErr.toExponential(3)),
      pass: ok,
    });
  }

  return {
    campaign: "09_gross_zagier_heegner_points",
    status: allPass ? "VERIFIED" : "FAILED",
    metrics: {
      curve: "37a1",
      discriminantsVerified: rows.filter(r => r.pass).length,
      generatorHeight: Number(hGen.toFixed(12)),
      maxCoordinateRecognitionErr: Number(maxCoordErr.toExponential(3)),
      exactGeneratorRecoveredAtDMinus7: rows.some(r => r.D === -7 && r.recoveredPoint === "(0/1, 0/1)"),
    },
    rows,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(runCampaign09(), null, 2));
}
