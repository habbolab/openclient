function bigIntExtendedGcd(i, e) {
  let t = i;
  let r = e;
  let a = 1n;
  let s = 0n;
  for (; r !== 0n;) {
    let o = t / r;
    [t, r] = [r, t - o * r];
    [a, s] = [s, a - o * s];
  }
  return { gcd: t, x: a };
}
__name(bigIntExtendedGcd, "bigIntExtendedGcd");
bigIntSetFunctionName(bigIntExtendedGcd, "bigIntExtendedGcd");
