# Monkey Town routing audit — 2026-12-13

Question: does the claimed "half of every sale goes back into the game world"
actually route to MfT-side value? **Verified from Sourcify source + live reads. YES (with one nuance).**

## Live config (eth_call, Base)

- CreatureBatch `0x9730…A5B5`: `primaryEngine` = FoodEngine `0x2865…1506d` ✓,
  `treasury` = founder `0xE2a4…aC10` (ops)
- FoodEngine: `paymentToken` = USDC ✓, `mftToken` = **MfT `0x8FB8…9bA3`** ✓,
  `pairToken` = `0x4380…25FCA` (V3 pair side)
- All three contracts verified source (Sourcify, chain 8453).

## Actual flows (from source)

| Action | Split | Destination |
|---|---|---|
| `mint()` $10 | $5 → treasury (founder/ops) + $5 → `engine.deepen()` | 50% ops, 50% engine |
| market `buy()` | 50% → seller + 50% → `engine.deepen()` | "half back into game world" ✓ |
| `buyAndFeed()` | penny payment → engine accrual (in-contract) | feeds drip pool |
| `engine.deepen()` | USDC → V2 swap → **MfT** → Uniswap V3 full-range position | engine-owned, permanent |
| V3 fees | `mftToken` side compounds 100% into position; `pairToken` side = monkey-owner drip | never leaks |

## Verdict

- The "game world" half is **MfT-denominated permanent liquidity** — every mint and
  every market sale buys MfT and locks it in an engine-owned V3 position. A real
  buy-pressure loop, not a claim.
- Nuance the marketing should keep honest: `mint()`'s other 50% goes to ops
  (founder treasury), not the engine. "Half back into the game world" is exactly
  true for market sales and effectively true for mints if ops spend is treated
  as team revenue. No routing fix needed; worth one honest line in the blueprint.
- `engineRegistryFrozen` not yet called + contracts pre-freeze — admin can still
  add engines (add-only) but cannot redirect the LP cut; `deepen()` target is the
  immutable `primaryEngine`. Low trust surface.
