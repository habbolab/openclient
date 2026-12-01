function bigIntGcd(i, e) {
  let t = i < 0n ? -i : i;
  let r = e < 0n ? -e : e;
  for (; r !== 0n;) [t, r] = [r, t % r];
  return t;
}
__name(bigIntGcd, "bigIntGcd");
bigIntSetFunctionName(bigIntGcd, "bigIntGcd");
