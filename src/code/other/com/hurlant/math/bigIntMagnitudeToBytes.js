function bigIntMagnitudeToBytes(i, e = 0) {
  let t = i < 0n ? -i : i;
  let r = [];
  for (; t > 0n;) {
    r.push(Number(t & 0xffn));
    t >>= 8n;
  }
  for (r.length === 0 && r.push(0); r.length < e;) r.push(0);
  r.reverse();
  return Uint8Array.from(r);
}
__name(bigIntMagnitudeToBytes, "bigIntMagnitudeToBytes");
bigIntSetFunctionName(bigIntMagnitudeToBytes, "bigIntMagnitudeToBytes");
