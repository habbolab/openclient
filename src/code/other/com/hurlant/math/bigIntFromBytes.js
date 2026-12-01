function bigIntFromBytes(i, e) {
  let t = 0n;
  for (let r of i) t = (t << 8n) | BigInt(r);
  if (!e && i.length > 0 && (i[0] & 128) !== 0) {
    t -= 1n << BigInt(i.length * 8);
  }
  return t;
}
__name(bigIntFromBytes, "bigIntFromBytes");
bigIntSetFunctionName(bigIntFromBytes, "bigIntFromBytes");
