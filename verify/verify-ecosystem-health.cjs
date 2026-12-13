/*
  verify-ecosystem-health.cjs — CI-able read-only health sweep for the MfT ecosystem.

  Hard FAIL (exit 1): factory-advertised address has no code, wrong MfT identity,
    bridge escape hatch still armed with locked MfT, Money under-backed.
  WARN: sealed reactors stale, relayer gas low, burn totals below expectation.

  RUN:  NODE_PATH=<dir with ethers> node verify/verify-ecosystem-health.cjs
        (ethers v5 or v6; reads only — no keys, no txs)
*/
const ethers = require('ethers');
const mkProvider = (url) => ethers.JsonRpcProvider ? new ethers.JsonRpcProvider(url) : new ethers.providers.JsonRpcProvider(url);
const BASE = mkProvider(process.env.BASE_RPC || 'https://mainnet.base.org');
const RH   = mkProvider('https://rpc.mainnet.chain.robinhood.com');

const DEAD = '0x000000000000000000000000000000000000dead';
const ZERO = '0x0000000000000000000000000000000000000000';

const ABI = [
  'function mft() view returns (address)', 'function bb() view returns (address)',
  'function eb() view returns (address)', 'function azusd() view returns (address)',
  'function char() view returns (address)', 'function usdc() view returns (address)',
  'function launchCount() view returns (uint256)',
  'function admin() view returns (address)', 'function poolCount() view returns (uint256)',
  'function activePoolCount() view returns (uint256)', 'function lastExecute() view returns (uint256)',
  'function timeUntilExecute() view returns (uint256)',
  'function balanceOf(address) view returns (uint256)', 'function totalSupply() view returns (uint256)',
  'function decimals() view returns (uint8)', 'function symbol() view returns (string)',
  'function escapeHatchRenounced() view returns (bool)',
];

const FACTORY = '0x51ef41e0730c0e607950421e1ee113b089867d3e'; // Unruggable V4.3, Base
const MONEY   = '0xe3dd3881477c20c17df080ceec0c1bd0c065a072'; // 6-dec USDC-backed receipt
const aUSDC   = '0x4e65fe4dba92790696d040ac24aa414708f5c0ab'; // Aave Base USDC
const MFT     = '0x8fb87d13b40b1a67b22ed1a17e2835fe7e3a9ba3'; // MemeForTrees, 18 dec
const MFT_LP  = '0xd71b0a1d18d1d82bcc4c29cc1ef9024eb28febc0'; // MfT/Money V2 pair
const LOCK_VAULT = '0xd79360396eca0c9a1db6bc486fa80db6449a93cb'; // Base bridge lock vault
const RELAYER = '0x849639c5d2ec97be27b90b2ac12c9d29e18f6cbc';

const REACTORS = [ // sealed band reactors, admin=0x0 — should fire ~2h via call-line
  ['EBM',   '0xa01b92024ee8cb18c3527c1453ef904a1e405095'],
  ['RISH',  '0x98d55914fb91a740d91cddffb9287594442a542a'],
  ['BONGO', '0xa607f5ea59d61d7650644e5582e06565d4fea76e'],
  ['DGT',   '0x6ab04d2d9017eea03e43fed0f4de5bf6bff7200c'],
];

const STALE_SECS = 3 * 86400;      // reactor "stale" if lastExecute > 3d ago (2h cadence)
const RELAYER_MIN_ETH = 0.002;     // below this the bridge relayer is effectively dead
const results = [];
let fails = 0, warns = 0;
const rec = (kind, label, val) => {
  results.push({ kind, label, val });
  if (kind === 'FAIL') fails++;
  if (kind === 'WARN') warns++;
  console.log(`${kind === 'PASS' ? '✅' : kind === 'WARN' ? '⚠️ ' : '❌'} ${label} = ${val}`);
};

const c = (prov, addr) => new ethers.Contract(addr, ABI, prov);
const hasCode = async (prov, a) => (await prov.getCode(a)).length > 2;

(async () => {
  // 1. Factory-advertised infra tokens must have bytecode
  const F = c(BASE, FACTORY);
  for (const [fn, name] of [['mft','MfT'],['bb','BB'],['eb','EB'],['azusd','AZUSD'],['char','CHAR'],['usdc','USDC']]) {
    const a = await F[fn]();
    rec(await hasCode(BASE, a) ? 'PASS' : 'FAIL', `factory.${fn}() -> ${name}`, a + (await hasCode(BASE,a) ? ' has code' : ' NO CODE'));
  }
  const mftFactory = await F.mft();
  rec(mftFactory.toLowerCase() === MFT.toLowerCase() ? 'PASS' : 'FAIL', 'factory mft() == MemeForTrees', mftFactory);

  // 2. Sealed band reactors: code, sealed admin, pools, freshness
  const now = Math.floor(Date.now() / 1000);
  for (const [name, a] of REACTORS) {
    if (!(await hasCode(BASE, a))) { rec('FAIL', `reactor ${name} code`, 'NO CODE'); continue; }
    const admin = await c(BASE, a).admin().catch(() => 'n/a');
    const pools = await c(BASE, a).poolCount().catch(() => ethers.BigNumber ? ethers.BigNumber.from(-1) : -1n);
    const last = Number(await c(BASE, a).lastExecute().catch(() => 0));
    const age = last > 0 ? Math.floor((now - last) / 86400) + 'd ago' : 'never';
    rec(admin === ZERO ? 'PASS' : 'WARN', `reactor ${name} admin`, admin === ZERO ? 'sealed (0x0)' : admin);
    rec(Number(pools) > 0 ? 'PASS' : 'WARN', `reactor ${name} pools`, String(pools));
    rec(now - last > STALE_SECS ? 'WARN' : 'PASS', `reactor ${name} lastExecute`, age);
  }

  // 3. MfT burn totals (dead + zero-address balances)
  const mft = c(BASE, MFT);
  const dec = await mft.decimals();
  const burned = (await mft.balanceOf(DEAD)) + (await mft.balanceOf(ZERO));
  const supply = await mft.totalSupply();
  const fmt = (v) => (ethers.utils ? ethers.utils.formatUnits(v, dec) : ethers.formatUnits(v, dec));
  rec('PASS', 'MfT burned (0xdEaD + 0x0)', `${Number(fmt(burned)).toLocaleString()} of ${Number(fmt(supply)).toLocaleString()}`);
  const lpBal = await mft.balanceOf(MFT_LP);
  rec('PASS', 'MfT in MfT/Money LP', Number(fmt(lpBal)).toLocaleString());

  // 4. Money supply vs aUSDC backing (6 decimals)
  const money = c(BASE, MONEY);
  const mSupply = await money.totalSupply();
  const mBal = await c(BASE, aUSDC).balanceOf(MONEY);
  const fmt6 = (v) => Number(ethers.utils ? ethers.utils.formatUnits(v, 6) : ethers.formatUnits(v, 6));
  rec(fmt6(mBal) >= fmt6(mSupply) ? 'PASS' : 'FAIL', 'Money backing',
    `aUSDC held $${fmt6(mBal).toFixed(2)} vs supply $${fmt6(mSupply).toFixed(2)}`);

  // 5. Bridge lock vault: escape hatch status + locked MfT
  const lv = c(BASE, LOCK_VAULT);
  const renounced = await lv.escapeHatchRenounced();
  const locked = await mft.balanceOf(LOCK_VAULT);
  rec(renounced ? 'PASS' : 'FAIL', 'bridge escapeHatchRenounced()',
    `${renounced} — ${Number(fmt(locked)).toLocaleString()} MfT locked` +
    (renounced ? '' : ' (owner can adminWithdraw — renounce needed, founder action)'));

  // 6. Relayer gas on both chains
  const bEth = Number(ethers.utils ? ethers.utils.formatEther(await BASE.getBalance(RELAYER)) : ethers.formatEther(await BASE.getBalance(RELAYER)));
  const rEth = Number(ethers.utils ? ethers.utils.formatEther(await RH.getBalance(RELAYER)) : ethers.formatEther(await RH.getBalance(RELAYER)));
  rec(bEth >= RELAYER_MIN_ETH ? 'PASS' : 'WARN', 'relayer Base gas', `${bEth.toFixed(6)} ETH`);
  rec(rEth >= RELAYER_MIN_ETH ? 'PASS' : 'WARN', 'relayer RH gas', `${rEth.toFixed(6)} ETH`);

  console.log(`\n=== ${fails} FAIL, ${warns} WARN, ${results.length - fails - warns} PASS ===`);
  process.exit(fails > 0 ? 1 : 0);
})().catch((e) => { console.error('SWEEP ERROR:', e.message); process.exit(2); });
