function bigIntToSignedBytes(i) {
  if (i === 0n) return Uint8Array.of(0);
  if (i > 0n) {
    let r = Array.from(bigIntMagnitudeToBytes(i));
    if ((r[0] ?? 0) & 128) {
      r.unshift(0);
    }
    return Uint8Array.from(r);
  }
  let e = Math.max(1, Math.ceil((bigIntBitLength(-i) + 1) / 8));
  let t = Array.from(bigIntMagnitudeToBytes((1n << BigInt(e * 8)) + i, e));
  for (; t.length > 1 && t[0] === 255 && ((t[1] ?? 0) & 128) === 128;) t = t.slice(1);
  return Uint8Array.from(t);
}
__name(bigIntToSignedBytes, "bigIntToSignedBytes");
bigIntSetFunctionName(bigIntToSignedBytes, "bigIntToSignedBytes");
