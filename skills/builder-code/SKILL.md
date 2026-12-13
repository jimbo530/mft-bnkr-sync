---
name: builder-code
description: Append an ERC-8021 Builder-Code attribution suffix to any raw calldata before submitting (Bankr arbitrary tx / cast send). Required for Base Builder Grant attribution — every tx the ecosystem sends should carry our registered code. Usage: node builder-code.cjs <calldata-hex> <code[,code2]>.
---

# ERC-8021 Builder Code suffix

Any skill that builds raw calldata should run its output through this helper
before submitting. The suffix is invisible to the contract (ABI decoders ignore
trailing bytes) and readable by Base's attribution parsers.

    node builder-code.cjs 0x<calldata> tasern        # -> calldata + suffix

- Codes: `^[a-z0-9_]{1,32}$`, comma-delimited for multiple (e.g. `tasern,bankr`).
- Schema 0 (canonical registry) — cheap, no extra args.
- The code MUST be minted/registered first (founder: base.dev builder codes).
  Use `tasern` as the ecosystem code unless a skill has its own registered code.
- Apply AFTER all other calldata construction — the marker must be the last bytes.
