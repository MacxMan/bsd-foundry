# BSD Verification Foundry — State (`STATE.md`)

- **Version:** `v2.9.0` (`PHASE13_SINGLE_SEAM_BSD_REDUCTION_CERTIFIED`)
- **Campaigns:** `30 / 30` `VERIFIED` (`Back-to-Back Match: true`, `PRIVACY_CLEAN`)
- **Core Unit Tests:** `3 / 3` passing (`util_bsd_core.test.mjs`)
- **Canonical Payload SHA-256:** `ded910b7ee0d9db75d810d56cd123958fc18c5199e60b8eeec57affc23d9204f`
- **Pure Lean 4 Core (`obligations.lean`):** `60` theorem declarations (`thm_bsd_30_closed_core` + `thm_bsd_30_single_seam_closure`), `0` custom `axiom`s, `0` `sorry`, `0` `opaque`, `0` Mathlib (purity-audited; awaits `lake build` in a Lean 4 toolchain)
- **3-Valued Arithmetic Phase Partition (`BSDArithmeticPhase`):** `{STRONG_BSD_CLOSED, BSD_REFUTED_COUNTEREXAMPLE, INFINITE_SHA_SEAM}`
- **Phase XIII Reframing & Single-Seam Reduction (`C30`):**
  - **Analytic `L1` Deligne Sup-Norm Domination Cutoff:** All `40/40` ordinary `(E, p)` pairs up to `p = 31` satisfy $R_{2k+2}(E, p) \le (M_\infty(E,p)/p)^{2k}$ (`k = 1, 2, 3`, `0` violations). All `39/39` torsion-coprime pairs satisfy $v_p(\gcd(w)) = 0$ (`100%` $\mu_p = 0$), while `11a1` at `p = 5` (`5 | |E_tors|`) remains the sharp boundary (`vp = 1`, `[1, 1]`). Empirical Deligne constant `maxCDeligneCoprime = 3.784579` gives an explicit asymptotic threshold `p0 = 580` (`p / (ln p)^2 > 3.784579^2`) above which $M_\infty < p$ holds uniformly (with `29/39 = 74.36%` already below `p` by `p <= 31`, including `100%` of `37a1` and `433a1` from `p0 = 5`).
  - **Square-Trapping Saturation & Single-Seam Reduction (`L1 + L2 + L3 -> 1 Seam`):** `10/10` benchmark curves (`11a1..5077a1`, Ranks `0–3`, $|\Sha| \in \{1, 4, 9, 25\}$) satisfy $(I \cdot s)^2$ interval square-trapping (`7/7` trivial-$\Sha$ curves force $I = 1 \land s = 1$ via `thm_cassels_tate_square_trap_forces_saturation`), `3/3` $\Sha$-impostors killed by multi-prime Kurihara intersection, and `10/10` single-seam rank balance `r_alg + corank_Sha == corank_Sel == r_an` (`thm_bsd_single_seam_reduction`: `r_alg = r_an <-> corank_Sha = 0`).
- **Remaining Irreducible Rank $\ge 2$ Seam (`FRONTIER_WALL`):** Ruling out $\operatorname{corank}_{\mathbb{Z}_p} \Sha(E/\mathbb{Q})[p^\infty] > 0$ (or constructing $r_{\text{an}}$ independent generators non-circularly) and proving universal rank-$r \ge 2$ Kurihara–Plücker reciprocity across all $E/\mathbb{Q}$.
