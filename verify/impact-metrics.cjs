/*
  impact-metrics.cjs — emits every PROVABLE MfT/ecosystem metric as JSON.
  Read-only, no keys. Numbers only — never trees-verified, never projections.
  A dashboard (tasern.quest/impact, bankr app) consumes stdout JSON directly.

  RUN:  NODE_PATH=<dir with ethers> node verify/impact-metrics.cjs
*/
const ethers = require('ethers');
const P = new (ethers.JsonRpcProvider || ethers.providers.JsonRpcProvider)(
  process.env.BASE_RPC || 'https://base-rpc.publicnode.com');
const fmt = (v, d) => Number(ethers.utils ? ethers.utils.formatUnits(v, d) : ethers.formatUnits(v, d));

const ERC20 = ['function totalSupply() view returns (uint256)', 'function balanceOf(address) view returns (uint256)', 'function decimals() view returns (uint8)', 'function escapeHatchRenounced() view returns (bool)', 'function lastExecute() view returns (uint256)'];
const POOL  = ['function getReserves() view returns (uint112,uint112,uint32)', 'function token0() view returns (address)'];
const c = (a, abi = ERC20) => new ethers.Contract(a, abi, P);

const A = {
  causeWallet: '0x0780b1456d5e60cf26c8cd6541b85e805c8c05f2',
  usdc:   '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913',
  mft:    '0x8fb87d13b40b1a67b22ed1a17e2835fe7e3a9ba3',
  mftLp:  '0xd71b0a1d18d1d82bcc4c29cc1ef9024eb28febc0',
  money:  '0xe3dd3881477c20c17df080ceec0c1bd0c065a072',
  ausdc:  '0x4e65fe4dba92790696d040ac24aa414708f5c0ab',
  bnkr:   '0x22af33fe49fd1fa80c7149773dde5890d3c76f3b',
  bnkrLp: '0x1941201a37f5548dbe01e900f01b539f508f6cbf',
  lockVault: '0xd79360396eca0c9a1db6bc486fa80db6449a93cb',
  dead: '0x000000000000000000000000000000000000dead',
  zero: '0x0000000000000000000000000000000000000000',
};
const FUNDS = { Money: A.money, PRGT: '0xee6fb5f324b05eff95fd59f4574050a891e6913d',
  'CHAR-R': '0xde12963128cbe9af173a37fff866ca4d4a194ff4', 'CCC-R': '0xb1265a9c15a467d7fce45e61d926e900ccb6bf7b',
  'BTC-T': '0x839baa00734f319c11f2869bc155c6b5fe35a283', 'ETH-T': '0x80d1edd0236a06283fd1212fdb12cfa79516933d' };
const REACTORS = { EBM: '0xa01b92024ee8cb18c3527c1453ef904a1e405095', RISH: '0x98d55914fb91a740d91cddffb9287594442a542a',
  BONGO: '0xa607f5ea59d61d7650644e5582e06565d4fea76e', DGT: '0x6ab04d2d9017eea03e43fed0f4de5bff7200c' };

(async () => {
  const out = { chain: 'base', at: new Date().toISOString(), metrics: {}, warnings: [] };
  const m = out.metrics;

  m.impactUsd = fmt(await c(A.usdc).balanceOf(A.causeWallet), 6);

  m.fundTvlUsd = {};
  for (const [n, a] of Object.entries(FUNDS)) {
    const d = Number(await c(a).decimals().catch(() => 6));
    m.fundTvlUsd[n] = fmt(await c(a).totalSupply(), d);
  }

  const pool = c(A.bnkrLp, POOL);
  const [r0, r1] = await pool.getReserves();
  const isBnkrT0 = (await pool.token0()).toLowerCase() === A.bnkr;
  m.bnkrInVault = fmt(isBnkrT0 ? r0 : r1, 18);

  const mft = c(A.mft), dec = await mft.decimals();
  m.mftBurned = fmt((await mft.balanceOf(A.dead)) + (await mft.balanceOf(A.zero)), dec);
  m.mftSupply = fmt(await mft.totalSupply(), dec);
  m.mftInMftMoneyLp = fmt(await mft.balanceOf(A.mftLp), dec);
  m.mftLockedInBridge = fmt(await mft.balanceOf(A.lockVault), dec);
  m.bridgeEscapeHatchRenounced = await c(A.lockVault).escapeHatchRenounced();
  if (!m.bridgeEscapeHatchRenounced) out.warnings.push('bridge escape hatch ARMED — locked MfT withdrawable by owner');

  const mSupply = await c(A.money).totalSupply();
  const backing = await c(A.ausdc).balanceOf(A.money);
  m.moneyBackingRatio = fmt(backing, 6) / fmt(mSupply, 6);

  const now = Math.floor(Date.now() / 1000);
  m.reactorLastExecuteAgeDays = {};
  for (const [n, a] of Object.entries(REACTORS)) {
    const last = Number(await c(a).lastExecute().catch(() => 0));
    m.reactorLastExecuteAgeDays[n] = last ? Math.floor((now - last) / 86400) : null;
    if (!last || now - last > 3 * 86400) out.warnings.push(`reactor ${n} stale`);
  }

  console.log(JSON.stringify(out, null, 2));
})().catch((e) => { console.error(JSON.stringify({ error: e.message })); process.exit(1); });
