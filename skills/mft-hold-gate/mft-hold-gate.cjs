/*
  mft-hold-gate.cjs — keyless MfT balance check + premium-tier lookup.
  Usage: node mft-hold-gate.cjs 0x<address>
  Prints the holder's MfT balance, % of supply, and which KOL-call frequency
  tier they qualify for (DROP-KOL-MODEL). Reads only; no keys.
*/
const https = require('https');

const MFT = '0x8FB87d13B40B1A67B22ED1a17e2835fe7e3a9bA3';
const SUPPLY = 100_000_000_000; // 100B, 18 decimals
const RPC = process.env.BASE_RPC || 'https://mainnet.base.org';

const TIERS = [ // token-count gates (DROP-KOL-MODEL)
  [10_000_000_000, '10% of supply — UNLIMITED calls'],
  [5_000_000_000,  '5% of supply — daily call'],
  [2_000_000_000,  '2% of supply — call every other day'],
  [1_000_000_000,  '1% of supply — 2 calls/week'],
  [500_000_000,    '0.5% of supply — 1 call/week'],
];

const rpc = (method, params) => new Promise((res, rej) => {
  const body = JSON.stringify({ jsonrpc: '2.0', id: 1, method, params });
  const u = new URL(RPC);
  const req = https.request({ hostname: u.hostname, path: u.pathname + u.search, method: 'POST',
    headers: { 'content-type': 'application/json' } }, (r) => {
    let d = ''; r.on('data', (c) => d += c); r.on('end', () => {
      try { const j = JSON.parse(d); j.error ? rej(new Error(j.error.message)) : res(j.result); }
      catch (e) { rej(e); }
    });
  });
  req.on('error', rej); req.end(body);
});

(async () => {
  const addr = (process.argv[2] || '').toLowerCase();
  if (!/^0x[0-9a-f]{40}$/.test(addr)) { console.error('usage: node mft-hold-gate.cjs 0x<address>'); process.exit(2); }
  const data = '0x70a08231' + '0'.repeat(24) + addr.slice(2); // balanceOf(address)
  const hex = await rpc('eth_call', [{ to: MFT, data }, 'latest']);
  const bal = Number(BigInt(hex) / 10n ** 18n) + Number(BigInt(hex) % 10n ** 18n) / 1e18;
  const pct = (bal / SUPPLY * 100);
  const tier = TIERS.find(([min]) => bal >= min);
  console.log(`address : ${addr}`);
  console.log(`MfT     : ${bal.toLocaleString('en-US', { maximumFractionDigits: 0 })} (${pct.toFixed(3)}% of supply)`);
  console.log(`tier    : ${tier ? tier[1] : 'none — below 0.5% gate'}`);
  process.exit(0);
})().catch((e) => { console.error('ERROR:', e.message); process.exit(1); });
