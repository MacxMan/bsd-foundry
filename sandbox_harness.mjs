#!/usr/bin/env node
// Standalone Deterministic CLI Sandbox Harness for Interactive / Scripted Inspection of Core & 4-Leap Frontier Engines

import { pathToFileURL } from "node:url";
import { CANONICAL_CURVES, analyzeCurve, isOnCurve, makePoint } from "./util_elliptic_exact.mjs";
import { computeLAt1 } from "./util_lfunction_certified.mjs";
import { computeRealPeriodAGM, computeRegulator, verifyRealPeriodDirectIntegral } from "./util_heights_regulator.mjs";
import { computeHeegnerPoint, findHeegnerDiscriminants } from "./util_heegner_gz.mjs";
import { runTwoIsogenyDescent } from "./util_selmer_descent.mjs";
import { verifyZagier157Exact } from "./util_sato_tate_murmurations.mjs";
import { computeMazurTatePrime, computePadicLFunctionModP } from "./util_leap1_mazur_tate_padic.mjs";
import { computeKolyvaginDerivativeBreakout } from "./util_leap2_kolyvagin_ribet.mjs";
import { runDarmonRotgerGenusAnalysis } from "./util_leap3_darmon_rotger_gks.mjs";
import { runMultiLeggedShtukaProxy } from "./util_leap4_shtuka_spine_collapse.mjs";
import {
  verifyGaussDworkHypergeometricDuality,
  computeKuriharaHypercubeMod2,
  computeKuriharaHypercubeMod3,
} from "./util_leap5_hypergeometric_kurihara_cube.mjs";
import { runCampaign23 } from "./campaign_23_tunnels_kill_first_and_twin_survivors.mjs";
import { runCampaign24 } from "./campaign_24_tame_variance_pigeonhole_and_quadratic_plucker_reciprocity.mjs";
import { runCampaign25 } from "./campaign_25_debunker_hardening_sha_impersonation_gram.mjs";
import { runCampaign26 } from "./campaign_26_wild_fourth_moment_rank3_plucker_blind_recovery.mjs";
import { runCampaign27 } from "./campaign_27_cross_pool_collapse_schatten_witt_minkowski.mjs";
import { runCampaign28 } from "./campaign_28_reframed_allk_multiprime_sha_and_lll_collapse.mjs";
import { runCampaign29 } from "./campaign_29_superobserver_4face_hypergeom_closure.mjs";
import { runCampaign30 } from "./campaign_30_analytic_l1_cutoff_and_single_seam_bsd_closure.mjs";
import { runCampaign31 } from "./campaign_31_orthogonal_sidestep_bockstein_parity_and_shadow_nogo.mjs";
import { runCampaign32 } from "./campaign_32_global_symmetry_breaker_and_adelic_bsd_closure.mjs";
import { runCampaign33 } from "./campaign_33_padic_strong_bsd_linvariant_and_algebraicity_closure.mjs";
import { runCampaign34 } from "./campaign_34_nonabelian_cubic_chabauty_and_genus2_visibility.mjs";
import { runCampaign35 } from "./campaign_35_allr_problem_spanning_bsd_spine.mjs";

export function inspectCurveFull(label) {
  const c = CANONICAL_CURVES[label];
  if (!c) throw new Error(`Unknown canonical curve: ${label}`);
  const info = analyzeCurve(c);
  const omega = computeRealPeriodAGM(c.ainvs);
  const omegaDirect = verifyRealPeriodDirectIntegral(c.ainvs);
  const L = computeLAt1(c, { analysis: info });
  const pts = c.gens.map(([x, y]) => makePoint(x, y));
  for (const P of pts) {
    if (!isOnCurve(c, P)) throw new Error(`Generator not on curve ${label}`);
  }
  const reg = computeRegulator(c, pts, info);
  const shaEst = (L.leadingCoeff * info.torsionOrder * info.torsionOrder) / (omega.OmegaE * reg.regulator * info.tamagawaProduct);
  return {
    label,
    ainvs: c.ainvs,
    conductor: info.conductor,
    torsionOrder: info.torsionOrder,
    torsionStructure: info.torsionStructure,
    tamagawaProduct: info.tamagawaProduct,
    localData: info.localData,
    realComponents: omega.realComponents,
    OmegaE: omega.OmegaE,
    OmegaDirectRelErr: Math.abs(omega.OmegaE - omegaDirect) / omega.OmegaE,
    rootNumber: L.inferredRootNumber,
    modularityErr: L.modularityErr,
    analyticRank: L.analyticRank,
    leadingCoeff: L.leadingCoeff,
    regulator: reg.regulator,
    shaAnalytic: shaEst,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const cmd = process.argv[2] || "summary";
  if (cmd === "curve" && process.argv[3]) {
    console.log(JSON.stringify(inspectCurveFull(process.argv[3]), null, 2));
  } else if (cmd === "heegner" && process.argv[3]) {
    const c = CANONICAL_CURVES[process.argv[3]];
    const Ds = findHeegnerDiscriminants(c.expectedN, 1);
    console.log(JSON.stringify(computeHeegnerPoint(c, Ds[0]), null, 2));
  } else if (cmd === "descent") {
    const A = Number(process.argv[3] ?? 0);
    const B = Number(process.argv[4] ?? -289);
    console.log(JSON.stringify(runTwoIsogenyDescent(A, B, `E(${A},${B})`), null, 2));
  } else if (cmd === "zagier157") {
    console.log(JSON.stringify(verifyZagier157Exact(), null, 2));
  } else if (cmd === "mazur") {
    const label = process.argv[3] || "5077a1";
    const p = Number(process.argv[4] || 13);
    console.log(JSON.stringify(computeMazurTatePrime(CANONICAL_CURVES[label], p), null, 2));
  } else if (cmd === "padic") {
    const label = process.argv[3] || "5077a1";
    const p = Number(process.argv[4] || 7);
    console.log(JSON.stringify(computePadicLFunctionModP(CANONICAL_CURVES[label], p), null, 2));
  } else if (cmd === "kolyvagin") {
    console.log(JSON.stringify(computeKolyvaginDerivativeBreakout(CANONICAL_CURVES["389a1"], -7, 5, 3), null, 2));
  } else if (cmd === "darmon") {
    console.log(JSON.stringify(runDarmonRotgerGenusAnalysis(), null, 2));
  } else if (cmd === "spine") {
    console.log(JSON.stringify(runMultiLeggedShtukaProxy(), null, 2));
  } else if (cmd === "hypercube") {
    const target = process.argv[3] || "5077a1";
    if (target === "dwork") {
      console.log(JSON.stringify(verifyGaussDworkHypergeometricDuality(), null, 2));
    } else if (target === "389a1") {
      console.log(JSON.stringify(computeKuriharaHypercubeMod3("389a1", [19, 79], 21), null, 2));
    } else if (target === "433a1") {
      console.log(JSON.stringify(computeKuriharaHypercubeMod3("433a1", [19, 43], 22), null, 2));
    } else {
      console.log(JSON.stringify(computeKuriharaHypercubeMod2("5077a1", [5, 13, 17], 21), null, 2));
    }
  } else if (cmd === "tunnels") {
    console.log(JSON.stringify(runCampaign23(), null, 2));
  } else if (cmd === "plucker") {
    console.log(JSON.stringify(runCampaign24(), null, 2));
  } else if (cmd === "debunker") {
    console.log(JSON.stringify(runCampaign25(), null, 2));
  } else if (cmd === "phase10") {
    console.log(JSON.stringify(runCampaign26(), null, 2));
  } else if (cmd === "phase11") {
    console.log(JSON.stringify(runCampaign27(), null, 2));
  } else if (cmd === "phase12") {
    console.log(JSON.stringify({ c28: runCampaign28(), c29: runCampaign29() }, null, 2));
  } else if (cmd === "phase13") {
    console.log(JSON.stringify(runCampaign30(), null, 2));
  } else if (cmd === "phase14") {
    console.log(JSON.stringify(runCampaign31(), null, 2));
  } else if (cmd === "phase15") {
    console.log(JSON.stringify(runCampaign32(), null, 2));
  } else if (cmd === "phase16") {
    console.log(JSON.stringify(runCampaign33(), null, 2));
  } else if (cmd === "phase17") {
    console.log(JSON.stringify(runCampaign34(), null, 2));
  } else if (cmd === "phase18") {
    console.log(JSON.stringify(runCampaign35(), null, 2));
  } else {
    const summary = ["11a1", "571a1", "681b1", "1058d1", "37a1", "389a1", "5077a1"].map(inspectCurveFull);
    console.log(JSON.stringify(summary.map(s => ({
      label: s.label,
      N: s.conductor,
      rank: s.analyticRank,
      tors: s.torsionOrder,
      cp: s.tamagawaProduct,
      reg: Number(s.regulator.toFixed(6)),
      sha: Number(s.shaAnalytic.toFixed(9)),
    })), null, 2));
  }
}
