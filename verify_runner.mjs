#!/usr/bin/env node
// Master Deterministic Verification Runner for the BSD Verification Foundry (35 Campaigns: 16 Core + 5 Frontier Leaps + Phase VI Hypercube + Phase VII Tunnels + Phase VIII Quadratic Plucker & Tame Pigeonhole + Phase IX Debunker Hardening + Phase X Wild 4th-Moment L1 / Rank-3 Plucker / Blind Cramer Point Recovery + Phase XI Cross-Pool Multi-Engine Collapse + Phase XII Reframed All-k Tower, Multi-Prime Sha Elimination, |Sha|>=1 LLL & 4-Face Master Closure + Phase XIII Analytic L1 Deligne Cutoff & Single-Seam BSD Reduction + Phase XIV Orthogonal Sidestep Collapse + Phase XV Global Symmetry-Breaking, Non-Circular 2-Covering Lifting, Adelic Propagation & Deligne Tail Certification + Phase XVI p-Adic Strong BSD across Ranks 1-3, Kedlaya Frobenius + Mazur-Stein-Tate Heights, Split-Multiplicative Tate L-Invariants & Kummer-Algebraicity / Brauer-Manin Closure + Phase XVII Non-Abelian Depth-3 Cubic Chabauty, Witt Free-Lie Dimension Escape, & Fisher Genus-2 Full Sha(E_17)[2] Visibility + Phase XVIII All-r Problem-Spanning BSD Spine: Prime-Only Weil-Mestre Rank-Peeling & MUSIC Zero Synthesis across Ranks 0-4, 2D Non-Commuting Holonomy, Rank-4 Strong BSD & Tamagawa-Cleared p-Adic Regulators, & 2D Visibility Energy Conservation).
// Runs all 35 campaigns back-to-back, verifies bit-exact SHA-256 determinism,
// audits Pure Lean 4 Core purity (0 axioms, 0 sorry, 0 opaque, 0 Mathlib),
// and enforces a strict OPSEC PRIVACY_CLEAN gate.

import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { runCampaign01 } from "./campaign_01_weierstrass_nagell_lutz_torsion.mjs";
import { runCampaign02 } from "./campaign_02_tate_algorithm_conductor_tamagawa.mjs";
import { runCampaign03 } from "./campaign_03_modular_lfunction_parity.mjs";
import { runCampaign04 } from "./campaign_04_agm_periods_canonical_heights.mjs";
import { runCampaign05 } from "./campaign_05_strong_bsd_rank0_trivial_sha.mjs";
import { runCampaign06 } from "./campaign_06_strong_bsd_rank0_nontrivial_sha.mjs";
import { runCampaign07 } from "./campaign_07_strong_bsd_rank1_atlas.mjs";
import { runCampaign08 } from "./campaign_08_strong_bsd_rank2_rank3.mjs";
import { runCampaign09 } from "./campaign_09_gross_zagier_heegner_points.mjs";
import { runCampaign10 } from "./campaign_10_two_isogeny_selmer_sha2.mjs";
import { runCampaign11 } from "./campaign_11_sato_tate_cm_equidistribution.mjs";
import { runCampaign12 } from "./campaign_12_tunnell_congruent_zagier157.mjs";
import { runCampaign13 } from "./campaign_13_quadratic_twists_murmurations.mjs";
import { runCampaign14 } from "./campaign_14_heegner_rank2_annihilation_wall.mjs";
import { runCampaign15 } from "./campaign_15_kill_first_obstruction_ledger.mjs";
import { runCampaign16 } from "./campaign_16_three_valued_bsd_closure.mjs";
import { runCampaign17 } from "./campaign_17_leap1_mazur_tate_iwasawa_lambda.mjs";
import { runCampaign18 } from "./campaign_18_leap2_kolyvagin_ringclass_breakout.mjs";
import { runCampaign19 } from "./campaign_19_leap3_darmon_rotger_diagonal_cycles.mjs";
import { runCampaign20 } from "./campaign_20_leap4_shtuka_proxy_and_spine_collapse.mjs";
import { runCampaign21 } from "./campaign_21_frontier_kill_first_and_closure.mjs";
import { runCampaign22 } from "./campaign_22_euler_hypercube_single_target_collapse.mjs";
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

const ROOT = dirname(fileURLToPath(import.meta.url));

function canonicalize(obj) {
  if (obj === null || typeof obj !== "object") return obj;
  if (Array.isArray(obj)) return obj.map(canonicalize);
  const out = {};
  for (const k of Object.keys(obj).sort()) {
    out[k] = canonicalize(obj[k]);
  }
  return out;
}

function canonicalizeForHash(obj) {
  if (typeof obj === "number") {
    if (!Number.isFinite(obj)) return String(obj);
    if (Number.isInteger(obj)) return Object.is(obj, -0) ? 0 : obj;
    if (Math.abs(obj) < 1e-10) return 0;
    const q = Number(obj.toPrecision(10));
    return Object.is(q, -0) ? 0 : q;
  }
  if (obj === null || typeof obj !== "object") return obj;
  if (Array.isArray(obj)) return obj.map(canonicalizeForHash);
  const out = {};
  for (const k of Object.keys(obj).sort()) {
    out[k] = canonicalizeForHash(obj[k]);
  }
  return out;
}

function sha256Hex(str) {
  return createHash("sha256").update(str, "utf8").digest("hex");
}

function runAllCampaignsOnce() {
  const c1_15 = [
    runCampaign01(),
    runCampaign02(),
    runCampaign03(),
    runCampaign04(),
    runCampaign05(),
    runCampaign06(),
    runCampaign07(),
    runCampaign08(),
    runCampaign09(),
    runCampaign10(),
    runCampaign11(),
    runCampaign12(),
    runCampaign13(),
    runCampaign14(),
    runCampaign15(),
  ];
  const c16 = runCampaign16(c1_15);
  const c17 = runCampaign17();
  const c18 = runCampaign18();
  const c19 = runCampaign19();
  const c20 = runCampaign20();
  const all20 = [...c1_15, c16, c17, c18, c19, c20];
  const c21 = runCampaign21(all20);
  const c22 = runCampaign22();
  const c23 = runCampaign23();
  const c24 = runCampaign24();
  const c25 = runCampaign25();
  const c26 = runCampaign26();
  const c27 = runCampaign27();
  const c28 = runCampaign28();
  const all28 = [...all20, c21, c22, c23, c24, c25, c26, c27, c28];
  const c29 = runCampaign29(all28);
  const c30 = runCampaign30();
  const c31 = runCampaign31();
  const c32 = runCampaign32();
  const c33 = runCampaign33();
  const c34 = runCampaign34();
  const c35 = runCampaign35();
  return [...all28, c29, c30, c31, c32, c33, c34, c35];
}

function auditLeanCorePurity() {
  const leanPath = join(ROOT, "obligations.lean");
  let src;
  try {
    src = readFileSync(leanPath, "utf8");
  } catch {
    return { present: false, clean: false, reason: "obligations.lean not found" };
  }
  const lines = src.split("\n");
  let inC = 0;
  let codeOnly = "";
  const forb = /\b(axiom|opaque|sorry|admit|unsafe|rcases|obtain|ring|linarith|nlinarith|norm_num|field_simp|aesop|push_neg)\b/;
  const badHits = [];
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    let code = "";
    for (let j = 0; j < raw.length; j++) {
      if (inC === 0 && raw[j] === "-" && raw[j + 1] === "-") break;
      if (raw[j] === "/" && raw[j + 1] === "-") { inC++; j++; continue; }
      if (raw[j] === "-" && raw[j + 1] === "/") { inC--; j++; continue; }
      if (inC === 0) code += raw[j];
    }
    const m = code.match(forb);
    if (m) badHits.push({ line: i + 1, hit: m[1] });
    codeOnly += code + "\n";
  }
  const mathlibImports = (codeOnly.match(/\bimport\s+Mathlib\b/g) || []).length;
  const theoremCount = (codeOnly.match(/\btheorem\b/g) || []).length;
  const hasClosedCore = /\btheorem\s+thm_bsd_35_closed_core\b/.test(codeOnly);
  const hasThreeValuedClosure = /\btheorem\s+thm_bsd_35_allr_problem_spanning_spine_bundle\b/.test(codeOnly);
  const clean =
    inC === 0 &&
    badHits.length === 0 &&
    mathlibImports === 0 &&
    theoremCount >= 95 &&
    hasClosedCore &&
    hasThreeValuedClosure;
  return {
    file: "obligations.lean",
    present: true,
    clean,
    commentBalance: inC,
    theoremCount,
    hasClosedCore,
    hasThreeValuedClosure,
    forbiddenHits: badHits.length,
    mathlibImports,
    sha256: sha256Hex(src),
  };
}

function auditPrivacyOpsec() {
  const violations = [];
  const emailRe = new RegExp("[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}", "g");
  const absPathRe = new RegExp("(\\/Users\\/|\\/home\\/|\\/app\\/applet|C:\\\\\\\\Users\\\\\\\\)", "g");
  const tokenRe = new RegExp("(ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AIza[0-9A-Za-z_-]{30,}|sk-[A-Za-z0-9]{20,})", "g");

  function walk(dir) {
    for (const entry of readdirSync(dir)) {
      if (entry === ".git" || entry === "node_modules") continue;
      const full = join(dir, entry);
      const st = statSync(full);
      if (st.isDirectory()) walk(full);
      else if (/\.(mjs|js|json|md|lean|yml|yaml|cff|txt)$/i.test(entry)) {
        const txt = readFileSync(full, "utf8");
        const rel = full.slice(ROOT.length + 1);
        for (const [kind, re] of [["email", emailRe], ["local_path", absPathRe], ["secret_token", tokenRe]]) {
          const m = txt.match(re);
          if (m) violations.push({ file: rel, kind, count: m.length });
        }
      }
    }
  }
  walk(ROOT);
  return {
    gate: violations.length === 0 ? "PRIVACY_CLEAN" : "PRIVACY_VIOLATION",
    violations,
  };
}

function main() {
  const args = new Set(process.argv.slice(2));
  const writeReceipt = args.has("--write-receipt");
  const quiet = args.has("--quiet");

  const run1 = runAllCampaignsOnce();
  const run2 = runAllCampaignsOnce();

  const rawHash1 = sha256Hex(JSON.stringify(canonicalize(run1)));
  const rawHash2 = sha256Hex(JSON.stringify(canonicalize(run2)));
  const hash1 = sha256Hex(JSON.stringify(canonicalizeForHash(run1)));
  const hash2 = sha256Hex(JSON.stringify(canonicalizeForHash(run2)));
  const deterministicMatch = rawHash1 === rawHash2 && hash1 === hash2;

  const leanAudit = auditLeanCorePurity();
  const privacyAudit = auditPrivacyOpsec();

  const verifiedCount = run1.filter(r => r.status === "VERIFIED").length;
  const allVerified = verifiedCount === 35 && deterministicMatch && leanAudit.clean && privacyAudit.gate === "PRIVACY_CLEAN";

  const receipt = canonicalize({
    foundry: "bsd-foundry",
    maintainer: "macxman",
    verdict: allVerified ? "VERIFIED_35_OF_35" : "FAILED",
    epistemicClosure: "PHASE18_ALLR_PROBLEM_SPANNING_BSD_SPINE",
    campaignsVerified: verifiedCount,
    campaignsTotal: 35,
    deterministicReplayMatch: deterministicMatch,
    canonicalPayloadSha256: hash1,
    leanCoreAudit: leanAudit,
    privacyGate: privacyAudit.gate,
    campaignStatuses: run1.map(c => ({
      campaign: c.campaign,
      status: c.status,
      metrics: c.metrics,
    })),
  });

  if (writeReceipt) {
    writeFileSync(join(ROOT, "RECEIPT.json"), JSON.stringify(receipt, null, 2) + "\n", "utf8");
  }

  if (!quiet) {
    console.log("========================================================================");
    console.log("  BSD CONJECTURE VERIFICATION FOUNDRY — 35-CAMPAIGN REPLAY RUNNER");
    console.log("========================================================================");
    for (const c of run1) {
      console.log(`  [${c.status.padEnd(8)}] ${c.campaign}`);
    }
    console.log("------------------------------------------------------------------------");
    console.log(`  Campaigns Verified : ${verifiedCount}/35`);
    console.log(`  Determinism SHA256 : ${hash1}`);
    console.log(`  Back-to-Back Match : ${deterministicMatch}`);
    console.log(`  Lean 4 Core Purity : ${leanAudit.clean ? `CLEAN (${leanAudit.theoremCount} theorems, 0 axioms, 0 sorry, 0 opaque)` : JSON.stringify(leanAudit)}`);
    console.log(`  OPSEC Privacy Gate : ${privacyAudit.gate}`);
    console.log("========================================================================");
  }

  if (!allVerified) {
    if (privacyAudit.violations.length > 0) {
      console.error("OPSEC VIOLATIONS:", JSON.stringify(privacyAudit.violations));
    }
    process.exit(1);
  }
}

main();
