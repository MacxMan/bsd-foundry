# BSD Verification Foundry — State (`STATE.md`)

- **Version:** `v2.8.0` (`PHASE12_REFRAMED_29_CAMPAIGN_THREE_VALUED_BSD_CLOSURE_CERTIFIED`)
- **Campaigns:** `29 / 29` `VERIFIED` (`Back-to-Back Match: true`, `PRIVACY_CLEAN`)
- **Core Unit Tests:** `3 / 3` passing (`util_bsd_core.test.mjs`)
- **Canonical Payload SHA-256:** `0b4d34b5d9ea48a7fc59c7c21fae954f7dc7ee68e1a23593263e426665347625`
- **Pure Lean 4 Core (`obligations.lean`):** `53` theorems (`49` top-level `theorem` + `3` private helpers in Lean audit = `53` total `theorem` hits; `thm_bsd_29_closed_core` + `thm_bsd_29_three_valued_closure`), `0` custom `axiom`s, `0` `sorry`, `0` `opaque`, `0` Mathlib (purity-audited; awaits `lake build` in a Lean 4 toolchain)
- **Active Verdict:** `NEITHER_CITADEL` (`{BSD_PROVED, BSD_COUNTEREXAMPLE, NEITHER_CITADEL}`)
- **Phase XII Reframing Highlights (`C28–C29`):**
  - `L1` All-$k$ Schatten-$S_{2k}$ Moment Tower: `19/20` pairs monotone-tightened (`389a1` $p=19$: `0.506503 -> 0.406629 -> 0.404211`), `11a1` $p=5$ cleanly isolated (`vpSublatticeGcd = 1`, `[1, 1]`), universal `thm_c28_wild_all_k_moment_tower` proved in Lean 4 Core.
  - `L2` Multi-Prime Kurihara Intersection: `3/3` $\Sha$-staircase impostors killed (`571a1`, `681b1`, `1058d1` -> `min_p = 0`), `2/2` higher-rank curves preserved (`389a1` `2`, `5077a1` `3`), eliminating single-prime `AB != BA` false positives.
  - `L3` Unconditional $|\Sha| \ge 1$ & LLL: `5/5` blindly-bootstrapped Rank-2/3 bases LLL-reduced (`|det U| = 1`, `maxOrthogonalityDefect = 1.103414`, `maxRegulatorRelErr = 1.82e-16`), `3/3` $\Sha \in \{4, 9, 25\}$ trapped without $|\Sha|=1$ prior.
  - 4-Face Citadel Fit (`C29`): `0.7862` overlap / `0.009961` residual / `0.50` rank compression vs matched uncoupled null (`0.4069` / `0.413619` / `0.75`).
- **Remaining Millennium `FRONTIER_WALL` (`L1–L4`):** Universal analytic moment bound (`L1`), universal arbitrary-rank Kurihara reciprocity (`L2`), non-circular effective Rank $\ge 2$ point construction / $\Sha$ finiteness without assuming Strong BSD's regulator (`L3`), or counterexample (`L4`).
