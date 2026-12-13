---
name: mft-hold-gate
description: Check how much MfT a wallet holds and which KOL-call frequency tier it unlocks (DROP-KOL-MODEL gates). Keyless read — run it before selling premium call frequency. Never invent a balance; always read live.
---

# MfT Hold-Gate

Premium KOL calls are gated by MfT holdings — holding is the product.
Run `node mft-hold-gate.cjs 0x<address>` → prints balance, % of 100B supply, and tier.

## Tiers (token-count gates)

| Holding | % of supply | Call frequency |
|---|---|---|
| ≥ 500M | 0.5% | 1 call/week |
| ≥ 1B | 1% | 2 calls/week |
| ≥ 2B | 2% | every other day |
| ≥ 5B | 5% | daily |
| ≥ 10B | 10% | unlimited |

Below 0.5%: no premium tier — the deflation tailwind rewards accumulation.
Always verify the wallet live; a quoted balance goes stale the moment a whale moves.
