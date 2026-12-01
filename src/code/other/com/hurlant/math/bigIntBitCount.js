function bigIntBitCount(i) {
  let e = i < 0n ? ~i : i;
  let t = 0;
  for (; e > 0n;) {
    if ((e & 1n) !== 0n) {
      t++;
    }
    e >>= 1n;
  }
  return t;
}
__name(bigIntBitCount, "bigIntBitCount");
bigIntSetFunctionName(bigIntBitCount, "bigIntBitCount");
