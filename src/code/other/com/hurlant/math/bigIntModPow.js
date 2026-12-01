function bigIntModPow(i, e, t) {
  if (t === 0n) return 0n;
  let r = 1n % t;
  let a = ((i % t) + t) % t;
  let s = e;
  for (; s > 0n;) {
    if ((s & 1n) !== 0n) {
      r = (r * a) % t;
    }
    s >>= 1n;
    a = (a * a) % t;
  }
  return r;
}
__name(bigIntModPow, "bigIntModPow");
bigIntSetFunctionName(bigIntModPow, "bigIntModPow");
