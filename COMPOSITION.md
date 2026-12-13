# Composition — mft-bnkr-sync

Skills, docs, staging packages, verify tooling

Categories: `product-contract` (deployed/immutable — source kept for verification),
`product-logic` (first-party app/game code — no OSS equivalent), `reinvented-wheel`
(bespoke code duplicating maintained OSS — refactor target), `test`, `artifact`, `docs`.

| Category | LOC |
|---|---:|
| product-contract | 3,766 |
| product-logic | 2,930 |
| reinvented-wheel | 1,032 |
| test | 568 |
| artifact | 56,995 |
| docs | 10,177 |
| other | 1,184 |

**Bespoke code: 8,296 LOC · reinvented-wheel share: 1,032 LOC**

## Reinvented wheels (refactor targets)

| File | LOC | OSS replacement |
|---|---:|---|
| `mft-bnkr-sync/staging/seas-dungeon-city/verify-onchain.cjs` | 174 | ad-hoc verify → cast + sourcify tooling |
| `mft-bnkr-sync/staging/seas-dungeon-city/build-packages.cjs` | 144 | page-builder → static site generator or keep as build tool |
| `mft-bnkr-sync/staging/fee-router-skill/smoke-deploy-via-factory.cjs` | 133 | bespoke deploy → Foundry script / DeployerFactory calldata |
| `mft-bnkr-sync/verify/verify-fee-flow-onchain.cjs` | 132 | ad-hoc verify → cast + sourcify tooling |
| `mft-bnkr-sync/staging/fee-router-skill/compile-fee-splitter.cjs` | 121 | bespoke compile → solc/foundry manifest |
| `mft-bnkr-sync/staging/bankr-deploy-skill/deploy-deployer-factory.cjs` | 90 | bespoke deploy → Foundry script / DeployerFactory calldata |
| `mft-bnkr-sync/verify/verify-all-gaps.cjs` | 69 | ad-hoc verify → cast + sourcify tooling |
| `mft-bnkr-sync/staging/seas-dungeon-city/probe-artifact-provenance.cjs` | 54 | ad-hoc chain probe → cast / standard verify |
| `mft-bnkr-sync/verify/verify-basescan.cjs` | 40 | ad-hoc verify → cast + sourcify tooling |
| `mft-bnkr-sync/verify/verify-sweep-runner.cjs` | 31 | ad-hoc verify → cast + sourcify tooling |
| `mft-bnkr-sync/verify/verify-followup.cjs` | 23 | ad-hoc verify → cast + sourcify tooling |
| `mft-bnkr-sync/verify/verify-g7-fryer.cjs` | 21 | ad-hoc verify → cast + sourcify tooling |
