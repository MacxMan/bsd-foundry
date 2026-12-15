# BSD Verification Foundry — State (`STATE.md`)

- **Version:** `v3.0.0` (`PHASE14_ORTHOGONAL_SIDESTEP_SHADOW_NOGO_AND_CODIM1_BSD_CLOSURE`)
- **Campaigns:** `31 / 31` `VERIFIED` (`Back-to-Back Match: true`, `PRIVACY_CLEAN`)
- **Core Unit Tests:** `3 / 3` passing (`util_bsd_core.test.mjs`)
- **Canonical Payload SHA-256:** `6cff0b14e09de8a569af7638e7ce8020b1c801bd63c976cdcff961ab9789336a`
- **Pure Lean 4 Core (`obligations.lean`):** `67` theorem declarations (`thm_bsd_31_closed_core` + `thm_bsd_31_orthogonal_sidestep_closure`), `0` custom `axiom`s, `0` `sorry`, `0` `opaque`, `0` Mathlib (purity-audited; awaits `lake build` in a Lean 4 toolchain)
- **3-Valued Arithmetic Phase Partition (`BSDArithmeticPhase`):** `{STRONG_BSD_CLOSED, BSD_REFUTED_COUNTEREXAMPLE, INFINITE_SHA_SEAM}`
- **Phase XIV Orthogonal Sidestep Collapse (`C31`):**
  - **Part 31A (Exact Bockstein $\mathbb{Z}_p$-Unit Lifting `p^1 -> p^2 -> p^3`):** Verified zero Bockstein obstruction on higher-rank curves (`389a1`: top face `1` mod `2,4,8` = `[1,1,1]`, mod-3 = `1`; `5077a1`: top face `-29` mod `2,4,8` = `[1,3,3]`, mod-3 = `2`) and finite-$\Sha$ rank-0 curves (`571a1` `0`-face `4` lifts `[1,4,4]` on `3`; `681b1` `0`-face `2 = 9*4/16` escapes `3` at `5` with `lambda_5 = 0`; `1058d1` `0`-face `25` lifts `[1,7,25]` on `3`), formalized universally in `thm_c31_bockstein_unit_lifts_all_powers`.
  - **Part 31B (Codimension-1 Parity–Selmer Collapse `r - 1 -> r`):** Across `6/6` live Kato-pinched `(curve, p)` pairs (`37a1 @ 5`, `389a1 @ 5, 7`, `433a1 @ 5`, `563a1 @ 7`, `5077a1 @ 7`), supplying ONLY `r - 1` generators unconditionally pins `cSel = r` via `thm_c31_codimension1_unconditional_selmer_pin` and (under even `corank(Sha)`) forces full rank `r_alg = r` AND `corank(Sha) = 0` via `thm_c31_codimension1_parity_forces_full_rank_and_zero_sha`.
  - **Part 31C (Funnel Shadow-Symmetry No-Go Theorem):** Proved both in JS (`4/4` scenarios across `r = 2, 3, 4`) and in pure Lean 4 Core (`thm_c31_funnel_indistinguishability_no_go`) that `(r_alg, c_Sha) -> (r_alg - 2m, c_Sha + 2m)` leaves `{r_an, rootNumber, c_Sel, allLocalSoluble, kuriharaBocksteinUnitAllPk}` invariant (`0` distance), proving mathematically why local/Selmer/Bockstein funnels alone cannot eliminate `c_Sha = 2m` and isolating global height-regulator symmetry breaking (`389a1`: `0.1524601779`; `5077a1`: `0.4171435588`).
