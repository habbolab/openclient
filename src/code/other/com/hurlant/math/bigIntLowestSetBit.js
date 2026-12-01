function bigIntLowestSetBit(i) {
  let e = 0;
  let t = i;
  for (; (t & 1n) === 0n;) {
    t >>= 1n;
    e++;
  }
  return e;
}
__name(bigIntLowestSetBit, "bigIntLowestSetBit");
bigIntSetFunctionName(bigIntLowestSetBit, "bigIntLowestSetBit");
