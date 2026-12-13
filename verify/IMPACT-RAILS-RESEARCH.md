# Impact rails — research + schemas (2026-12)

Three researched components, in dependency order. All are additive —
no changes to any live contract.

## 1. MGRO retirement rail (Treegens integration)

Treegens (closest impact competitor) ships audited Proof-of-Tree:
in-app filming only (no uploads → no AI fakes), frame-tracked seedling IDs
(no double counting), TGN-staked verifiers with 10% slashing, and **canonical
MGRO eco-credit retirement to a dead address on Base** (1 MGRO = 1 mangrove
grown ≥3 years).

We should NOT rebuild their proof apparatus. The surpass move is composition:
**MfT becomes the monetary layer that retires MGRO.**

Proposed rail (all off-the-shelf, ~0 custom contract code):
```
donor sends USDC ─▶ swap USDC→MGRO (Uniswap) ─▶ MGRO.transfer(0x…dEaD)
                                              └─ emits verifiable retirement
```
- The pattern already exists in our own docs — CHAR credits burn as fees
  accumulate. MGRO retirement is the same move pointed at an audited credit.
- Result: MfT inherits Protofire-audited impact proof + adds the mechanics
  Treegens lacks (burn, lock, LP floor, game demand).
- Track retired total in `impact-metrics.cjs` as `mgroRetired` =
  `MGRO.balanceOf(dead)` once the swap path exists.

Open item: MGRO token address + its liquid pair on Base need one on-chain
probe before wiring (not yet grounded — do it before claiming the rail).

## 2. Survival-monitoring schema ("trees surviving", not "trees planted")

Current literature: credits/plantings should be **discounted for expected
mortality**; buffer pools underestimate reversal risk 2.5–7x under severe
disturbance. Reporting raw counts is the weak claim competitors make.

Cheap off-the-shelf monitoring stack:
- **deadtrees.earth** — open global Sentinel-2 10m standing-deadwood +
  canopy-mortality maps (deep-learned from drone orthophotos).
- **Geo-Proof Oracle** (GeoChain Labs) — parcel polygon + STAC → Sentinel-2
  NDVI + Sentinel-1 SAR → persisted MRV proof. Working OSS pipeline.
- **NPV unmixing** — non-photosynthetic-vegetation fraction beats plain NDVI
  for dieback (MAE ≤13.6%).

Schema for a per-planting-site record (JSON, lives next to site registry):
```json
{
  "siteId": "guat-001",
  "polygon": "<geojson>",
  "plantedCount": 5000,
  "plantedAt": "2026-04-01",
  "survivalChecks": [
    { "date": "2026-10-01", "source": "deadtrees.earth|geoproof",
      "mortalityFraction": 0.12, "estimatedSurviving": 4400 }
  ],
  "reportedSurviving": 4400
}
```
Dashboard rule: display `reportedSurviving` (conservative, discounted),
never `plantedCount`, as the headline. "Trees surviving" is strictly more
defensible than every competitor's "trees planted".

## 3. Tramo locks (vesting-tranche LP lock pattern)

"Tramo" = tranche. For staged LP-lock commitments (e.g. lock 25% now,
25% per quarter), the existing pattern in the ecosystem is the
**add-only lock vault** — same shape as the bridge vault (no withdrawal
path, renounced control) with multiple deposit buckets instead of one.

Options, cheapest first:
1. **Reuse the sealed-vault bytecode** N times — one vault per tranche,
   staggered renounce. Zero new code; each tranche is independently provable.
2. **Cliff/stream vesting contract** (e.g. a Sablier-style or simple
   time-release) — only needed if tranches must *unlock to a beneficiary*
   rather than stay locked. For "locked forever" pledges, option 1 wins:
   the pledge is the lock itself.

Recommendation: option 1 — N vault deployments via DeployerFactory is a
calldata-only task, each tranche verifiable by `balanceOf(vault)` with no
trust in a vesting admin.
