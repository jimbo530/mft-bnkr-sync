/*
  builder-code.cjs — append an ERC-8021 Schema-0 attribution suffix to calldata.
  Usage: node builder-code.cjs <calldata-hex> <code[,code2,...]>
  Prints the suffixed calldata to stdout. Feed the output to the same
  submit path (Bankr arbitrary tx / cast send) unchanged — the suffix is
  ignored by the contract's ABI decoder and read by attribution parsers.

  Suffix layout (schema 0, canonical registry):
    codes          ASCII, comma-delimited  (each ^[a-z0-9_]{1,32}$)
    codesLength    1 byte — length of codes incl. delimiters
    schemaId       1 byte — 0x00
    ercMarker      16 bytes — 0x8021 x8

  Codes must be registered in the chain's canonical Code Registry before
  they attribute to us (founder: mint at base.dev).
*/
const codes = (process.argv[3] || 'tasern').split(',');
const data = (process.argv[2] || '').replace(/^0x/, '');

if (!/^[0-9a-fA-F]*$/.test(data) || data.length % 2) { console.error('bad calldata hex'); process.exit(2); }
for (const c of codes) {
  if (!/^[a-z0-9_]{1,32}$/.test(c)) { console.error(`bad code "${c}" — ^[a-z0-9_]{1,32}$`); process.exit(2); }
}
const codesHex = Buffer.from(codes.join(','), 'ascii').toString('hex');
const codesLen = (codesHex.length / 2).toString(16).padStart(2, '0');
const MARKER = '80218021802180218021802180218021';
console.log('0x' + data + codesHex + codesLen + '00' + MARKER);
