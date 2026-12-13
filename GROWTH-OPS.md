# Growth ops checklist — distribution items that need a human, not code

Every item here is account/form/config work. None needs a contract change.
Ordered by effort-to-impact.

## 1. DexScreener Enhanced Token Info (ETI) — ~15 min, free

dexscreener.com → token page → "Update token info". Submit for **MfT
`0x8FB87d13B40B1A67B22ED1a17e2835fe7e3a9bA3`** and **Money
`0xe3dd3881477c20C17Df080cEec0C1bD0C065A072`**:

- Logo, header, description ("locked-forever LP, autonomous burn network, every
  launched token is born an MfT buyer").
- Links: memefortrees.com, tasern.quest, X, Gardens community, (Telegram — §3).
- CRITICAL: there are **two tokens with on-chain symbol "MfT"** — ours
  (`0x8FB8…9bA3`) and a USDC-receipt token. ETI descriptions should name the
  full address; the symbol collision is the #1 agent/user footgun.

## 2. X content pivot (@MemeForTrees automation)

Current automated posts earn ~0.3% engagement. Swap the content mix to
verifiable milestones — the numbers are all live-readable
(`verify/impact-metrics.cjs` emits them as JSON):

- Burn milestones: "N MfT burned to date" (mftBurned metric — a real, growing number).
- LP floor updates, launch fee-routing notices, game/Monkey Town events.
- Keep emoji-salad OFF; post 2–4x/day max, each with one verifiable claim + link.
- NEVER promise price outcomes — "buyback will pump it" language carries
  securities-classification risk. Describe mechanics, not targets.

## 3. Community chat (founder creates, ~10 min)

- **Telegram group = primary.** Where Base-memecoin/bankrbot-adjacent holders
  already are; zero infra; home for crank days + tournament sign-ups.
- **Farcaster `/mft` channel = onchain outpost.** Codebase already ships the
  miniapp SDK — create it, don't staff it.
- Discord deferred until tournaments prove demand.
- Pin: impact dashboard, Gardens community, arcade, the impact-metrics numbers.
- Success metric = on-chain actions/week from chat CTAs, not member count.

## 4. Free distribution channels (application forms, founder)

- **Giveth QF rounds** — quadratic funding; nominations when rounds open.
- **Base Builder Grant** — needs ERC-8021 attribution on txs; helper shipped
  at `skills/builder-code/`. Mint the `tasern` (or `mft`) code at base.dev first.
- **Base Batches** — accelerator; unruggable launcher is the application piece.

## 5. Community crank days (uses what exists, zero code)

The reactors' `execute()` is permissionless — a scheduled "burn day" where
holders race to fire the reactor first produces real DexScreener signal
(volume + unique makers) with zero wash trading. Evidence: discrete announced
burn events move microcap price (~+5.8% CAR in event studies); steady
mechanical burns don't. One coordinated crank day > a month of autopilot
for visibility. Announce in Telegram, post the on-chain proof after.
