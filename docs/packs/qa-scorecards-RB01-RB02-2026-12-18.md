# QA Scorecards — Festive Pair

**Analyst:** final gate · **Date:** 2026-12-18 · **Bundle:** DP-2026-12-18-F1 (RB-01, RB-02)
**Discipline:** numbers computed by analyst are `DERIVED`; figures carried from designer are `DESIGNER CLAIM — verify with master-ji`. Nothing below is lived fact without a source.

---

# QA SCORECARD — Shab-e-Noor / RB-01 / 2026-12-18

| Gate | 0–5 | Status | Evidence / notes |
|---|---|---|---|
| Originality | 4.5 | PASS | Shifts named: relocate (hem band → asymmetric vertical overlay panel), border math (tapering vertical), negative-space inversion (filled vines → outline-only kora), density gradient. Overlay risk: low — no catalogued source combines asymmetric panel + outline kora + taper; not mappable chunk-for-chunk to one original. Palette proposed (#3B1220 wine), extends house identity, not copied. |
| Craft feasibility | 3.5 | CONCERN | Terminology correct throughout (kora=prong-set faceted disc, moti=pearl, cutdana=flat bead, all used where construction holds). Stack = 1 heavy (kora) + 2 light (moti, cutdana) + cuff ring → within ≤3 heavy rule. Hours 84–103 h for ~30% coverage on a single 18"-to-4" panel at 2.2" grid — **plausible but unbenchmarked**; no comparable hour figure in bundle → `ESTIMATE — verify with master-ji`. Prong security on organza is the real risk; designer did include a 10cm test-patch gate before deposits (good). Concern: 2–2.5 karigar-weeks/piece is the single heaviest item in the whole drop; one karigar illness stalls a paid order. |
| Unit economics | 3.5 | PASS w/ note | Cost PKR 74,000 `DESIGNER CLAIM` (fabric ~23,700 + beads ~12,000 + labor ~24,000 + stitching ~10,000 + pack/ship ~4,300 = 74,000 DERIVED, arithmetically consistent). Margin at 155,000 = **52.3% DERIVED** → clears 50% couture floor. Deposit 77,500 covers at-risk fabric+handwork (~60k) → **Y**. Bulk buy: **N**. Note: deposit (50%) covers at-risk but leaves little buffer if a second fabric re-order is needed mid-production; acceptable at this margin. |
| Zero-stock readiness | 4 | PASS | Per-order, lead time 5–6 wk stated. Capacity addressed (heaviest piece; 2 in flight per karigar max). Pre-order module states deposit / balance / window / cancellation (48-h full refund, then production credit) — all four present. Fit specs: full XS–XL measurement table present → remote-buyer ready. |
| PDP disclosure | 3.5 | CONCERN | AI-assisted imagery disclosed ✔. Handcraft variation disclosed ✔. Lead/deposit/refund on PDP ✔. "Limited to 8 pieces" tied to stated monthly capacity (genuine, not theatre) ✔. Karigar credit generic-honest ("adda team, Lahore") ✔. Concern: compare-at 175,000 on a pre-order first drop with no prior sale — anchor is thin; not a breach but softens trust. Recommend dropping compare-at on first drop. |

## Red flags
- Compare-at price on a first-ever drop (no established selling price yet) — minor credibility risk.
- Single heaviest piece in the drop = capacity bottleneck; not blocking, but drops must not over-book RB-01 slots.

## Required fixes
None blocking. Two notes to carry into listing (not gate failures):
1. Drop `compareAtPrice` to null on the first drop unless a genuine launch price is set.
2. Production is capped by master-ji's test-patch sign-off — do not collect deposits until the 10cm kora test passes.

## Verdict
**GO** — originality is clear by construction (4 shifts, no single-source overlay), craft terminology and technique confinement to a flat non-stretch zone are correct, unit economics clear the 50% couture floor with deposit covering at-risk cost and zero bulk buy, and all required disclosures plus genuine limited-run framing are present. Carry the two notes into listing.

## Locked listing spec (RB-01)

```
name:              Shab-e-Noor Hand-Kora Organza Kalidar
slug:              shab-e-noor-organza-kalidar
sku:               ALX-RB01
category:          Festive
collection:        Festive Atelier (owner may rename)
price:             155000
compareAt:         null
cost (verify):     74000
deposit:           77500
fabric:            Organza over cotton-silk lining
color / hex:       Midnight Wine / #3B1220
sizes:             XS, S, M, L, XL (made to order)
stock:             0 (pre-order)
badge:             Made to Order
status:            DRAFT → ACTIVE at launch
```

**PDP disclosure (final wording):** *Images are AI-assisted concept renders, not photographs of the final garment. Each piece is hand-crafted in our Lahore atelier; motif spacing, bead tones and lattice details vary slightly from piece to piece. Preview production photography is published before the first orders dispatch.*

**Lead time:** 5–6 weeks · **Deposit:** PKR 77,500 (50%) at order, balance PKR 77,500 before dispatch · **Cancellation:** full refund within 48 hours / before fabric cutting; thereafter, deposit converts to production credit.

**Listing readiness:** *Approved for pre-order listing — but confirm the kora test-patch hours with master-ji and set the deposit line only after that test passes.*

---

# QA SCORECARD — Raat ki Rani / RB-02 / 2026-12-18

| Gate | 0–5 | Status | Evidence / notes |
|---|---|---|---|
| Originality | 4.5 | PASS | Shifts named: relocate (body scatter → cape edge), symmetry flip (worked pearl edge vs clean gota edge), ground swap (chiffon over contrast matte undertop), border math (shortened micro-kiran). Overlay risk: low — the cape-as-frame construction with asymmetric worked/plain edges has no single-source map. Palette proposed (marigold cream, wine accent, gold), inverts house emphasis, not copied. |
| Craft feasibility | 4 | PASS | Terminology correct (moti=pearls, cutdana=bead, gota=ribbon appliqué, kiran=fringe). Stack = 2 heavy-ish (moti scatter, gota) + finishes → within rule. Hours 60–76 h for a 3" edge band + two other edges — **plausible**; backed the scatter with organza strip to prevent pucker (correct construction thinking). One karigar per cape, sectioned scatter to allow a second hand — consistent low-volume reproducibility. Self-flagged: `ESTIMATE — verify with master-ji`. |
| Unit economics | 2.5 | CONCERN | **This is the failing gate.** Designer's own correction states fabric+trim+embroidery+tailoring ≈ **PKR 70,400 `DESIGNER CLAIM`** against price 122,000 → **margin 42.3% DERIVED — below the 45% pret floor.** Deposit 61,000 covers at-risk fabric+handwork (~58k) → **Y**. Bulk buy: **N**. Zero-upfront rule satisfied. But margin cannot pass as-is. Designer named the two fixes: price → PKR 128,000 (42.3%→ **45.0% DERIVED**) OR trim tailoring scope. Requires one re-price to clear. |
| Zero-stock readiness | 4 | PASS | Per-order, 4–5 wk lead stated. Capacity realistic (1.5 karigar-weeks; pairs with RB-01). Pre-order module: deposit / balance / window / cancellation all present. Fit table XS–XL + fit note (free-size cape, choose undertop by bust) → remote-ready. |
| PDP disclosure | 3.5 | CONCERN | AI disclosure ✔, variation ✔, lead/deposit/refund ✔, genuine 8-set limit ✔, generic karigar credit ✔. Same compare-at concern as RB-01 (138,000 anchor on a first drop). Also: long description explicitly tells the customer "turn one way for drama" — good, but the PDP should state the worked edge is on the **wearer's right** to avoid returns on expectation mismatch. |

## Red flags
- **RED — Gate 3:** margin 42.3% below 45% floor. Blocking until re-priced or scoped.
- Compare-at anchor on a first drop (minor).
- Edge-side ambiguity in description (minor, returns risk).

## Required fixes (REVISE)
1. **Re-price to PKR 128,000** (DERIVED margin 45.0%) — or cut one tailoring element (e.g., drop trouser pockets + simplify lining) to reach 45% at 122,000. Pick one and restate the cost build.
2. Set `compareAtPrice: null` on first drop (or establish a real launch price).
3. Add one PDP line: *"The pearl-scattered band is on the wearer's right front edge."*
4. Restore the cost build so fabric+trim+labor+tailoring+pack/ship sums cleanly to the new unit cost (the designer's own note had an arithmetic inconsistency mid-paragraph — must resolve to a single clean figure).

**Gate to flip:** Gate 3 Unit Economics (CONCERN → PASS). Originality/craft/zero-stock/disclosure already at PASS/CONCERN — only economics + 3 minor PDP lines block GO.

## Verdict
**REVISE** — a strong, original, feasible piece that fails only on unit economics: at PKR 122,000 the DERIVED margin is 42.3%, under the 45% pret floor. Re-price to PKR 128,000 (or trim scope to hit 45% at 122k), clear the compare-at anchor, and add the worked-edge-side line; then it reaches GO. Not a KILL — the design, craft plan, and zero-stock model are sound; the economics are fixable in one iteration.

*No locked listing spec issued — locks only on GO.*

---

## Portfolio note (analyst → owner)

Of the two festive pieces, **RB-01 is listable now** (GO, with two soft notes). **RB-02 needs one re-price cycle.** Both are the two heaviest items in your 5–8/month capacity; do not book more than one RB-01 + one RB-02 in the same production month or the light pret pieces (RB-03/04) will starve. Residual risk across both: every hour figure is still `DESIGNER CLAIM — verify with master-ji` on the test patches before deposits are collected.
