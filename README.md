# `bsd-foundry` (`v3.0.0`)

**31-Campaign Deterministic BSD Verification & Orthogonal Sidestep Collapse Foundry: Deligne Sup-Norm `L1` Cutoff, Bockstein $\mathbb{Z}_p$ Lifting, Codimension-1 Parity Pin, Funnel Shadow-Symmetry No-Go Theorem, and 67-Theorem Zero-Axiom Lean 4 Core**

[![BSD Verification Foundry CI](https://github.com/MacxMan/bsd-foundry/actions/workflows/verify.yml/badge.svg)](https://github.com/MacxMan/bsd-foundry/actions/workflows/verify.yml)
![Node.js >= 18](https://img.shields.io/badge/node-%3E%3D18-brightgreen)
![Zero Dependencies](https://img.shields.io/badge/dependencies-0-blue)
![Campaigns Verified](https://img.shields.io/badge/campaigns-31%2F31%20VERIFIED-blue)
![Lean 4 Core: 67 Theorems](https://img.shields.io/badge/obligations.lean-67%20theorems%20%7C%200%20axioms%20%7C%200%20sorry-informational)
![License: MIT](https://img.shields.io/badge/license-MIT-green)

> **Epistemic stance ("The Third Way"):** Rather than guessing past the arithmetic horizon or chasing local obstructions one by one, `bsd-foundry` closes **both sides of the Rank $\ge 2$ BSD seam** across **31 consecutive deterministic campaigns** and a **67-theorem zero-axiom Lean 4 Core**: finite-curve Strong BSD (`r = 0..3`, $|\Sha| \in \{1, 4, 9, 25\}$), the analytic Deligne sup-norm cutoff (`40/40` pairs), Bockstein $\mathbb{Z}_p$-unit lifting (`p^1 -> p^2 -> p^3`), codimension-1 parity collapse (`r - 1` points close rank `r`), AND the formal **Funnel Shadow-Symmetry Indistinguishability No-Go Theorem** (`thm_c31_funnel_indistinguishability_no_go`) — proving *mathematically* why `(L1, L2, local Selmer, Bockstein)` funnels cannot distinguish `(r_alg, c_Sha)` from `(r_alg - 2m, c_Sha + 2m)`.

---

## Start Here (Reader's Guide)

If you are opening this repository for the first time, read in this order:

1. **[`CLOSURE_MONOGRAPH_BSD.md`](./CLOSURE_MONOGRAPH_BSD.md)** — Complete monograph across Phases I–XIV (`C01–C31`), the 4-Leap Orthogonal Attack, Single-Seam Reduction, and Phase XIV Orthogonal Sidestep Collapse.
2. **[`obligations.lean`](./obligations.lean)** — Standalone pure Lean 4 Core formalization (`67` theorem declarations, **0 `axiom`s, 0 `sorry`s, 0 `opaque`s, 0 Mathlib**), anchored by `thm_bsd_31_closed_core` and `thm_bsd_31_orthogonal_sidestep_closure`.
3. **[`INSIGHTS_AND_LEAN_AUDIT.md`](./INSIGHTS_AND_LEAN_AUDIT.md)** — Candid Tier A / Tier B / Tier C audit separating unconditional machine-checked algebra & no-go proofs from conditional global exit bridges.
4. **[`campaign_31_orthogonal_sidestep_bockstein_parity_and_shadow_nogo.mjs`](./campaign_31_orthogonal_sidestep_bockstein_parity_and_shadow_nogo.mjs)** — Closing Phase XIV verifier certifying Bockstein lifting, Codimension-1 parity collapse, and the Funnel Shadow-Symmetry No-Go Theorem.

---

## The Headline Closure: Single-Seam Arithmetic Partition

Under the Rank–Selmer–$\Sha$ balance `r_alg + corank_Sha = corank_Sel = r_an`, `thm_bsd_single_seam_reduction` proves `r_alg = r_an <-> corank_Sha = 0`, partitioning BSD into **three** exhaustive arithmetic phases (`BSDArithmeticPhase`):

| Certified Phase Regime | Mathematical Meaning | Verified Landmarks Across `C01–C30` |
| :--- | :--- | :--- |
| **`STRONG_BSD_CLOSED`** | Finite $|\Sha| = s^2$, $r_{\text{alg}} = \operatorname{corank}\text{Sel} = r_{\text{an}}$, outward BSD quotient traps $(I \cdot s)^2$. | Ranks $0, 1$ unconditional (`Wiles/BCDT + Gross–Zagier + Kolyvagin`); `10/10` curves (`11a1..5077a1`, Ranks `0..3`, $|\Sha| \in \{1, 4, 9, 25\}$) satisfy square-trapping (`7/7` trivial-$\Sha$ force `I = 1` AND `s = 1` via `thm_cassels_tate_square_trap_forces_saturation`). |
| **`BSD_REFUTED_COUNTEREXAMPLE`** | Parity mismatch, $r_{\text{alg}} > r_{\text{an}}$, or finite $|\Sha|$ contradicting $Q_{\text{BSD}}$. | Ruled out across every tested curve (`0` parity violations, `0` square-trap failures, `maxRankRegErr <= 9.55e-15`). |
| **`INFINITE_SHA_SEAM`** *(Funnel Shadow-Symmetry Wall)* | The **exact irreducible seam** at $r \ge 2$: $(r_{\text{alg}}, c_{\Sha}) \mapsto (r_{\text{alg}} - 2m, c_{\Sha} + 2m)$ preserves $\{r_{\text{an}}, w_E, c_{\text{Sel}}, \text{local Selmer}, \text{Bockstein}\}$ identically (`thm_c31_funnel_indistinguishability_no_go`). | **Phase XIV (`C31`):** `2/2` higher-rank (`389a1`, `5077a1`) + `3/3` $\Sha$-impostor Bockstein lifts pass `p^1 -> p^2 -> p^3` (`thm_c31_bockstein_unit_lifts_all_powers`); **ONLY `r - 1` points** unconditionally pin `c_Sel = r` & force `c_Sha = 0` under even $\Sha$ (`6/6` Kato pinches, **1 point closes Rank 2**); `4/4` shadow pairs identically invisible to funnel observers (`0` distance) vs global regulator breaking (`389a1 = 0.1525`, `5077a1 = 0.4171`). Plus `C30` Deligne cutoff (`p0 = 580`, `40/40` domination) & `C29` 4-Face Fit (`0.7862` vs `0.4069` null). |

---

## Quick Start (Zero External Dependencies)

Requires **Node.js ≥ 18** (no `npm install`):

```bash
# Unit tests (3/3) + all 31 campaigns twice back-to-back + Lean Core purity + OPSEC audit
npm test

# Fast headline verification (~30s, Phases XII–XIV: C28–C31)
npm run verify:fast

# Regenerate canonical SHA-256 receipt cleanly
npm run receipt

# Interactive sandbox commands across core curves & Phases V–XIV
node sandbox_harness.mjs curve 5077a1
node sandbox_harness.mjs phase13
node sandbox_harness.mjs phase14
```

**Latest Verified Receipt (`RECEIPT.json`):** `VERIFIED_31_OF_31`, `Back-to-Back Match: true`, `Determinism SHA256: 6cff0b14e09de8a569af7638e7ce8020b1c801bd63c976cdcff961ab9789336a`, `Lean 4 Core Purity: CLEAN (67 theorems, 0 axioms, 0 sorry, 0 opaque)`, `PRIVACY_CLEAN`.

---

## Kill-First Obstruction Ledger (`16 / 16` Pruned Dead Ends + Reframings)

| Target / Assumption | Killed By | Empirical Evidence & Consequence |
| :--- | :--- | :--- |
| **`KILL-1..6` Naive Rank-$\ge 2$ Solvers** | `C15` | Direct Heegner derivatives annihilate identically at $r_{\text{an}} \ge 2$ (`C14`); parity/naïve heuristics pruned before leap elevation. |
| **`FRONTIER-KILL-1..5` (Static Darmon–Rotger & Single-Leg Proxy)** | `C19–C21` | Static $\psi = \mathbf{1}$ collapses; surviving Hida/diagonal/Kolyvagin/shtuka legs collapse 2-to-1 onto a single Kurihara top face (`C22`). |
| **`TUNNEL-1` (Tunnel 4 INTO Positivity Skew)** | `C23` | Skew sign flips kill naive quadratic form positivity in pure Lean Core (`thm_c23_tunnel4_skew_sign_flip_kills_positivity`). |
| **`TUNNEL-2` (Tunnel 3 Chebotarev Without $\mu_p = 0$)** | `C23` | $\mu_5(11a2) = 1 > 0$ blocks Chebotarev alone; broken cleanly at $p = 7, 13$ via Tame Variance Pigeonhole (`C24`). |
| **`PHASE8-KILL-1` ($\log p$ Parseval Wild $L^2$ Wall)** | `C26–C30` | Shattered by $4$th/$6$th/all-$k$ Schatten tower (`19/20` monotone) and `C30` Deligne sup-norm domination `40/40` + `39/39` `vp = 0`. |
| **`PHASE8-KILL-2` (Linear Plücker Proxy)** | `C24–C26` | Replaced by exact Quadratic Kurihara–Plücker Reciprocity & `det3x3` Cauchy–Binet Gram identity (`5077a1` `10/10` 3-faces). |
| **`PHASE9-KILL-1` (`571a1` Single-Prime $\Sha$ Impersonation)** | `C25, C28` | Single prime $p=2$ mimics rank-2 on Rank-0 `571a1`; killed `3/3` (`571a1, 681b1, 1058d1 -> 0`) via multi-prime Kurihara intersection (`AB != BA` gap = `1`). |

---

## How to Audit This Repository (3 Tracks)

### Track A — For Skeptical Mathematicians
1. Read `CLOSURE_MONOGRAPH_BSD.md` for all mathematical laws, exact precision tolerances, and Phase XIII Single-Seam Reduction.
2. Inspect `obligations.lean` Sections 3–8 (`thm_bsd_31_closed_core`, `thm_c31_bockstein_unit_lifts_all_powers`, `thm_c31_codimension1_parity_forces_full_rank_and_zero_sha`, `thm_c31_funnel_indistinguishability_no_go`, `thm_bsd_31_orthogonal_sidestep_closure`).
3. Cross-check `INSIGHTS_AND_LEAN_AUDIT.md` to verify exact Tier A vs Tier B separation and the `p0 = 580` Deligne scaling law.

### Track B — For Computational Engineers
- `npm run verify:fast` runs `C28–C31` end-to-end (IEEE-754 outward interval arithmetic, Cholesky + LLL, Deligne cutoff up to `p = 31`, Bockstein mod-`p^k` tower, Codimension-1 Kato pinches, Funnel Shadow-Symmetry audit).
- `node sandbox_harness.mjs curve 5077a1` / `node sandbox_harness.mjs phase14` inspect Rank-3 and Phase XIV data interactively.

### Track C — 4-Step Protocol for AI Audit Agents
1. Run `npm test` — verifies `3/3` unit tests + `31/31` back-to-back deterministic replays + Lean Core purity + `PRIVACY_CLEAN`.
2. Run the CI receipt drift check: confirm committed `RECEIPT.json` `canonicalPayloadSha256` matches live `node verify_runner.mjs --write-receipt --quiet` (`6cff0b14e09de8a569af7638e7ce8020b1c801bd63c976cdcff961ab9789336a`).
3. Spot-check `campaign_30_analytic_l1_cutoff_and_single_seam_bsd_closure.mjs` and `campaign_31_orthogonal_sidestep_bockstein_parity_and_shadow_nogo.mjs`.
4. Confirm `MANIFEST.json` (`v3.0.0`, `31` campaigns, `67` Lean theorems) matches `RECEIPT.json`.

---

## License

MIT — Copyright (c) 2026 `MacxMan`. See `LICENSE` and `CITATION.cff`.
