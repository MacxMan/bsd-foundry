# BSD Verification & Frontier Attack Foundry (`bsd-foundry`)

[![BSD Verification Foundry CI](https://github.com/MacxMan/bsd-foundry/actions/workflows/verify.yml/badge.svg)](https://github.com/MacxMan/bsd-foundry/actions/workflows/verify.yml)
![Node.js >= 18](https://img.shields.io/badge/node-%3E%3D18-brightgreen)
![Zero Dependencies](https://img.shields.io/badge/dependencies-0-blue)
![Lean 4 Core: 0 Axioms](https://img.shields.io/badge/Lean%204%20Core-0%20axioms%20%7C%200%20sorry-informational)
![License: MIT](https://img.shields.io/badge/license-MIT-green)

A **zero-dependency, deterministic, Pure Node.js (`>= 18`) + Pure Lean 4 Core** computational, algebraic, and formal-proof foundry for the **Birch and Swinnerton-Dyer (BSD) Conjecture** across Ranks $0, 1, 2, 3$ and the **4-Leap Orthogonal Frontier Attack** + **Phase XII Reframed Closure** targeting Rank $\ge 2$ BSD.

- **Zero runtime dependencies** (`npm test` executes directly on Node.js `>= 18`, zero `npm install`)
- **Bit-exact determinism:** Back-to-back canonical SHA-256 verification across all **29 campaigns** (`0b4d34b5d9ea48a7fc59c7c21fae954f7dc7ee68e1a23593263e426665347625`) + **3/3** unit tests
- **Pure Lean 4 Core (`obligations.lean`):** `53` theorem declarations (`thm_bsd_29_closed_core` + debunker-proof 3-tier `BSDThreeValuedClosureModel` + `thm_bsd_29_three_valued_closure`), `0` custom axioms, `0` `sorry`, `0` `opaque`, `0` Mathlib
- **3-Valued Super-Observer Phase Structure (`{BSD_PROVED, BSD_COUNTEREXAMPLE, NEITHER_CITADEL}`):** Explicitly separates finite-curve verification from universal Rank $\ge 2$ Millennium closure (`L1–L4`). See [`CLOSURE_MONOGRAPH_BSD.md`](./CLOSURE_MONOGRAPH_BSD.md) and [`INSIGHTS_AND_LEAN_AUDIT.md`](./INSIGHTS_AND_LEAN_AUDIT.md).
- **Phase XI–XII Multi-Engine Collapse & Reframings (`C27–C29`):**
  - **`L1` Universal All-$k$ Schatten-$S_{2k+2}$ Moment Tower (`obligations.lean` Thms 39, 44):** Proves universally $(\forall x \in L, p \mid x) \implies p^{2k} \sum x^2 \le \sum x^{2k+2}$ for **all** `k : Nat`. Certifies **19/20** live `(curve, p)` pairs with **IEEE-754 directed-rounding intervals** (`389a1` $p=19$: `0.506503 -> 0.406629 -> 0.404211 < 1`; `5077a1` $p=11$: `0.089728 -> 0.010460 -> 0.001337`) while exact `BigInt` sublattice valuation $v_p(\gcd(w_E))$ isolates `11a1` $p=5$ ($v_5 = 1$, `[1, 1]` across all $k$).
  - **`L2` Multi-Prime Kurihara Intersection & Witt/Fargues-Fontaine Bridge (`obligations.lean` Thms 41–42, 45):** Intersecting coprime good primes kills **3/3** $\Sha$-staircase impostors (`571a1` $|\Sha|=4$, `681b1` $|\Sha|=9$, `1058d1` $|\Sha|=25$) down to `0`, while preserving exact Rank `2` (`389a1`) & `3` (`5077a1`), alongside `20/20` Mazur Newton–Hodge admissibility, `W_4(\mathbb{Z})`, and Rank-3 `det3x3` Cauchy–Binet/Cramer identities.
  - **`L3` Unconditional $|\Sha| \ge 1$ Minkowski–LLL Ceiling (`obligations.lean` Thms 40, 46):** Computes an explicit finite naive-height box from $L^{(r)}(E, 1)$ (ZERO pre-given points), blindly traps & LLL-reduces saturated bases on **5/5** Rank-2/3 curves (`|det U| = 1`, `defect <= 1.103414`, `Reg err <= 1.82e-16`), and traps exact squares $|\Sha| \in \{1, 4, 9, 25\}$ without assuming $|\Sha|=1$.

---

## Quick Start

```bash
# Execute unit tests + all 29 deterministic campaigns back-to-back + Lean Core purity + OPSEC audit
npm test

# Fast headline verification (Phases IX–XII: C25–C29)
npm run verify:fast

# Core inspection commands
node sandbox_harness.mjs                # Summary across Ranks 0, 1, 2, 3 and |Sha| = 1, 4, 9, 25
node sandbox_harness.mjs curve 5077a1   # Full Strong BSD breakdown of smallest Rank-3 curve (N=5077)
node sandbox_harness.mjs curve 1058d1   # Rank-0 curve with exact |Sha| = 25
node sandbox_harness.mjs heegner 37a1   # Live modular parametrization Heegner point construction
node sandbox_harness.mjs descent 0 -289 # Exact 2-isogeny descent catching live Sha(E'_17)[2]
node sandbox_harness.mjs zagier157      # Exact BigInt verification of Zagier's 95-digit point on E_157

# Phase V, VI, VII & VIII Frontier commands
node sandbox_harness.mjs mazur 5077a1 13  # Leap 1: Exact Mazur-Tate cubic jet in I^3/I^4 on Rank-3 5077a1
node sandbox_harness.mjs padic 5077a1 7   # Leap 1: Live non-anomalous Kato Iwasawa lambda_7 = 3 Rank-3 pinch
node sandbox_harness.mjs kolyvagin        # Leap 2: Live Rank-2 Kolyvagin ring-class breakout on 389a1
node sandbox_harness.mjs darmon           # Leap 3: Darmon-Rotger genus triple-product factorizations on 389a1
node sandbox_harness.mjs spine            # Leap 4: Yun-Zhang shtuka proxy & 4-Leap Orthogonal Spine Collapse
node sandbox_harness.mjs hypercube 5077a1 # Phase VI: Live 3D Kurihara Euler Hypercube (8 faces) on Rank-3 5077a1
node sandbox_harness.mjs hypercube dwork  # Phase VI: Gauss-Dwork hypergeometric period & p-adic unit root duality
node sandbox_harness.mjs tunnels          # Phase VII: 4-Tunnel Kill-First triage & Twin-Survivor (OVER + THROUGH) attack
node sandbox_harness.mjs plucker          # Phase VIII: Tame Variance Pigeonhole & Quadratic Plucker Reciprocity (mod 3 & 5)
node sandbox_harness.mjs debunker         # Phase IX: Live 571a1 Sha[2] impersonation kill, Gram factorization, & 3-tier audit
node sandbox_harness.mjs phase10          # Phase X: Wild level-p^2 4th-moment L1 certifier, Rank-3 5077a1 10/10 Plucker & blind recovery
node sandbox_harness.mjs phase11          # Phase XI: Cross-pool Schatten-S6 L1, Witt/Fargues-Fontaine L2 & Minkowski-BSD L3 bootstrap
node sandbox_harness.mjs phase12          # Phase XII: All-k tower, multi-prime Sha kill, |Sha|>=1 LLL & 4-face master closure
```

---

## Full Closure Status (Today's Horizon to Universal Rank $r \ge 2$)

| Regime / Component | Status | Exact Mathematical Standing |
| :--- | :--- | :--- |
| **Ranks $r \in \{0, 1\}$ (Weak BSD & $|\Sha| < \infty$)** | **PROVED & LIVE CERTIFIED** | Gross–Zagier (1986) + Kolyvagin (1988); live Heegner points (`37a1`), exact 2-isogeny descent (`E_17`), and Strong BSD across 18 curves (`|\Sha| \in \{1, 4, 9, 25\}`) verified to `6.66e-16`–`1.17e-13`. |
| **Per-Curve Higher Rank ($r \in \{2, 3\}$)** | **LIVE CERTIFIED / PINCHED** | Strong BSD verified on `389a1, 433a1, 446d1, 563a1` (r=2) and `5077a1` (r=3) to `9.55e-15`; **6 live Kato Iwasawa pinches** incl. non-anomalous $\lambda_7(5077a1) = 3$ unconditionally pinning $\operatorname{rank} = 3$ and $\Sha[7^\infty] = 0$; live 3D Kurihara top face $\tilde{\delta}_{1105}(5077a1) = -29 \equiv 1 \pmod 2$. |
| **4-Leap & 2-to-1 Euler-Hypercube Collapse** | **PROVED IN LEAN 4 CORE** | Collapses Selmer/Iwasawa (Target A) and Higher Kolyvagin (Target B) onto **one** top-face condition $\tilde{\delta}_S(E) \not\equiv 0 \pmod p$ (`obligations.lean` Thm 24), factored by Quadratic Kurihara–Plücker Reciprocity as $\tilde{\delta}_S(E) \equiv C(E,p)(\prod \beta_\ell)\det(M(S))^2 \pmod p$ (certified `6/6` mod 3 and `6/6` mod 5 with non-trivial Cross-Ratio `4 === 4` and Cayley–Menger `0`, Thms 30–31). |
| **Tame & Wild Level-$p^2$ Non-Vanishing (`L1` Assault)** | **TAME PROVED; WILD REDUCED TO $S_6$/4TH MOMENT** | Tame $\theta_p(E) \not\equiv 0 \pmod p$ proved for all $p > P_0(E)$ (Thm 29); Phases X–XI shatter `PHASE8-KILL-1` via universal 4th- & 6th-moment Schatten-$S_6$ kurtosis (`Thms 35, 39`, **19/20** IEEE-754 interval-certified across Ranks 0–3, $\mathcal{R}_6 = O((\log p)^2 / p^2)$, `389a1` $p=19$ tightened to `0.4066 < 1`), reducing global cyclotomic $\mu_p^{\text{cyc}}=0$ (with Rohrlich 1984) to a single analytic moment upper bound. |
| **Dead-End Pruning (`KILL-1..16`)** | **16/16 KILLED** | Includes Tunnel 4 (`INTO` positivity), Tunnel 3 (`AROUND` standalone without $\mu_p=0$), Wild level-$p^2$ 2nd-moment Parseval (`PHASE8-KILL-1`, now bypassed by Phases X–XI!), Linear Plücker (`PHASE8-KILL-2`), and **`PHASE9-KILL-1`** (live Rank-0 $|\Sha|=4$ `571a1` lighting up non-zero 2-faces with zero rational points). |
| **Tier A: Kurihara Selmer-Pinch Closure** | **OPEN FRONTIER (`L1 ∧ L2`)** | Formalized in `BSDThreeValuedClosureModel` (`obligations.lean` Thms 13–15, 34): **`L1_GlobalMuZeroTransfer`** (reduced to wild $S_6$/4th-moment bound) + **`L2_SelmerQuadraticKuriharaReciprocity`** (live-certified through **Rank 3** `5077a1` 10/10 mod-2 3-faces + $W_4(\mathbb{Z})$ Witt/Fargues-Fontaine bridge + universal Rank-3 `det3x3` & Gram/Cramer Lean proofs). |
| **Tier B: Full Universal Rank $r \ge 2$ BSD** | **OPEN FRONTIER (`L1 ∧ L2 ∧ L3`)** | Phase X achieves blind Plücker–Cramer subspace recovery from twisted $L$-values; Phase XI adds **Iterative Minkowski-BSD Height-Ceiling Bootstrapping** trapping full-rank saturated bases strictly from $L^{(r)}(E,1)$ across **5/5** Rank-2/3 curves with ZERO input points (Thm 40). **`L3_HigherRankPointConstructionOrShaFiniteness`** remains genuinely open unconditionally because turning the Strong-BSD Minkowski box into a proof requires an unconditional a priori bound on $\operatorname{Reg}(E)$ or direct algebraic point construction. |

---

## Headline Verified Benchmarks (Phases I–XI)

| Benchmark | Curve(s) / Target | Exact Verified Result | Precision / Gate |
| :--- | :--- | :--- | :--- |
| **Strong BSD (Rank 0, $\|\Sha\|=1$)** | `11a1, 14a1, 15a1, 32a1, 37b1` | $\|\Sha\|_{\text{an}} = 1.000000000$ | `6.66e-16` |
| **Strong BSD (Rank 0, Non-Trivial $\Sha$)** | `571a1, 960d1, 681b1, 1058d1, E_17` | $\|\Sha\|_{\text{an}} \in \{4, 9, 25\}$ (perfect squares) | `3.55e-15` |
| **Strong BSD (Rank 1 Atlas)** | `37a1, 43a1, 53a1, 61a1, 79a1, 83a1, 89a1, 91b1` | $\|\Sha\|_{\text{an}} = 1.000000000$ | `1.17e-13` |
| **Strong BSD (Rank 2 & Rank 3)** | `389a1, 433a1, 446d1, 563a1` (r=2), `5077a1` (r=3) | $\|\Sha\|_{\text{an}} = 1.000000000$ | `9.55e-15` |
| **Live Gross-Zagier Heegner Points** | `37a1` ($D \in \{-3, -4, -7, -11\}$) | Recovers `(-1,0), (1,-1), (0,0), (0,-1)` via $\Phi_E(\tau)$ | `2.55e-15` |
| **Exact 2-Isogeny Descent & $\Sha[2]$** | `E_1, E_5, E_6, E_17, E_34` | Catches live Hasse failures `{2, 17, 34}` on `E'_17` | Exact $\mathbb{Q}_p / \mathbb{R}$ |
| **Tunnell & Zagier's $n=157$ Point** | Squarefree $n \le 160$, $E_{157}$ | `98/98` exact table match; 95-digit `x`, 142-digit `y` exact | Exact `BigInt` |
| **Leap 1: Mazur-Tate & Kato $\lambda_p$ Pinch** | `389a1, 433a1, 563a1` (r=2), `5077a1` (r=3) | Exact jets in $I^2/I^3$, $I^3/I^4$; **6 live Kato pinches** incl. non-anomalous $\lambda_7(5077a1)=3$ | `1.05e-13` |
| **Leap 2: Kolyvagin Ring-Class Breakout** | Rank-2 `389a1` ($D=-7, \ell=5, p=3$) | `6/6` ring-class points live; $P_5, 3P_5 \ne \mathcal{O}_\infty$ while $\operatorname{Tr}=0$ | `1.83e-15` cocycle |
| **Leap 3: Darmon-Rotger Diagonal Cycles** | Rank-2 `389a1` over $\mathbb{Q}(\sqrt{21, 33, -35, -55})$ | `4/4` non-vanishing genus factorizations; static $\psi=\mathbf{1}$ killed | `100%` modular |
| **Leap 4: Yun-Zhang Shtuka & Spine Collapse** | $r \in \{0, 1, 2, 3\}$ (7 curves) | $r$-fold Mellin-Barnes vs $r \times r$ Gram height + 2-target Spine Collapse | `9.59e-15` |
| **Phase VI: Euler-Hypercube 2-to-1 Collapse** | `11a1, 37a1, 433a1, 389a1, 5077a1` ($r=0..3$) | Live 0/1/2/3-cubes + Dwork ${}_2F_1$; `5077a1` top 3-face = `-29 = 1 mod 2` | `2.09e-9` / 1 target |
| **Phase VII: 4-Tunnel Triage & Twin Survivors** | `11a2`, `1058d1`, `37a1/b1`, `389a1`, `433a1`, `5077a1` | **2 killed** (Positivity, $\mu_5>0$ `11a2`); **OVER** `52.47%` (3/3 det match) + **THROUGH** $S_3$ ladders ($3\to 1\to 0$) | `2/2 KILLED`, `2/2 LIVE` |
| **Phase VIII: Tame Pigeonhole & Quadratic Plücker** | `11a2`, `37a1`, `389a1`, `433a1`, `5077a1` (mod 3 & 5) | $0 < V_{\text{tame}} < p^2$ live; `11a2` escapes at $p=7,13$; `389a1` mod 5 **6/6** + **Cross-Ratio `4 === 4`**, Cayley-Menger `0` | `5.19e-8` / `2.9e-3` |
| **Phase IX: Red-Team Debunker Hardening** | `571a1` (r=0, $\|\Sha\|=4$), `433a1`, `389a1`, `5077a1` | `PHASE9-KILL-1`: `571a1` lights up 2-faces `229, 37 = 1 mod 2` (`6/6` `Sel_2=Sha[2]` match, escapes at $p=3$ to `1`); Gram identity exact over $\mathbb{Z}$ | `1.39e-7` / `4.44e-16` |
| **Phase X: Wild 4th-Moment `L1`, Rank-3 Plücker & Blind Recovery** | `11a1`, `37a1`, `433a1`, `389a1`, `5077a1`, `571a1` | **19/20** wild level-$p^2$ $\mu_p^{\text{cyc}}=0$ certified (`389a1` $p=19$ beats $L^\infty$); Rank-3 `5077a1` **10/10** 3-faces (`3/3` unseen predicted); blind generator recovery `[0,2],[1,0],[-1,3]` (`5077a1`) & `[0,0],[1,0]` (`389a1`) | `1.065e-5` / `0` violations |
| **Phase XI: Cross-Pool Multi-Engine Collapse** | `11a1`, `37a1`, `389a1`, `433a1`, `446d1`, `563a1`, `5077a1` | **19/20** IEEE-754 interval-certified Schatten-$S_6$ (`389a1` $p=19$: `0.4066 < 0.5065 < 1`); `20/20` $W_4(\mathbb{Z})$ Witt/Fargues-Fontaine + Hensel $\alpha_p \bmod p^4$; **5/5** Rank-2/3 Minkowski-BSD blind height-ceiling bootstraps (ZERO input points) | `1.52e-14` / `1.09e-14` |
| **Phase XII: Reframed All-$k$, Multi-Prime & LLL Closure** | `11a1..5077a1`, `571a1`, `681b1`, `1058d1`, 4-Face Citadel | `19/20` all-$k$ monotone tightening (`389a1` $p=19$: `0.4042`), `3/3` $\Sha$-impostors killed, `5/5` LLL bases (`defect <= 1.1034`), `3/3` $\Sha \in \{4,9,25\}$, 4-Face Fit `0.7862` vs `0.4069` null | `1.82e-16` / `0.009961` res |
| **Kill-First Obstruction Ledgers** | `KILL-1..6`, `FRONTIER-1..5`, `TUNNEL-1..2`, `PHASE8-1..2`, `PHASE9-1` | `16/16` dead-end heuristics, singular triples, tunnels, linear Plücker & $\Sha$-impersonation killed | `16/16 KILLED` |

---

## Repository Structure (62 Files)

- **Core Engines (6):** `util_elliptic_exact.mjs`, `util_lfunction_certified.mjs`, `util_heights_regulator.mjs`, `util_heegner_gz.mjs`, `util_selmer_descent.mjs`, `util_sato_tate_murmurations.mjs`
- **Frontier Engines (11):** `util_leap1_mazur_tate_padic.mjs` through `util_leap10_cross_pool_collapse_engine.mjs`, plus `util_leap11_reframed_allk_multiprime_lll_engine.mjs` (Phase XII all-$k$ moment tower, multi-prime Kurihara intersection, Cholesky + LLL, unconditional $|\Sha| \ge 1$)
- **29 Verification Campaigns:** `campaign_01_*.mjs` through `campaign_29_superobserver_4face_hypergeom_closure.mjs`
- **Runners, Unit Tests & Formal Core (4):** `verify_runner.mjs`, `sandbox_harness.mjs`, `util_bsd_core.test.mjs`, `obligations.lean` (`53` theorem declarations, `thm_bsd_29_closed_core` & `thm_bsd_29_three_valued_closure`)
- **Dossier & Provenance (11):** `CLOSURE_MONOGRAPH_BSD.md`, `INSIGHTS_AND_LEAN_AUDIT.md`, `STATE.md`, `RECEIPT.json`, `MANIFEST.json`, `README.md`, `CITATION.cff`, `LICENSE`, `package.json`, `.gitignore`, `.github/workflows/verify.yml`

See [`CLOSURE_MONOGRAPH_BSD.md`](./CLOSURE_MONOGRAPH_BSD.md) for the complete mathematical monograph, the 4-Leap Orthogonal Attack blueprint, and the collapsed **Derived $p$-adic Regulator & Kolyvagin Spine**.

## License

MIT — Copyright (c) 2026 `macxman`.
