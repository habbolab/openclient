function parseBigIntRadix(i, e) {
  let t = Math.trunc(e);
  if (t < 2 || t > 36) return 0n;
  let r = false;
  let a = 0n;
  for (let s of i.toLowerCase()) {
    if (s === "-" && a === 0n) {
      r = true;
      continue;
    }
    let index = radixDigits.indexOf(s);
    if (!(index < 0 || index >= t)) {
      a = a * BigInt(t) + BigInt(index);
    }
  }
  return r ? -a : a;
}
__name(parseBigIntRadix, "parseBigIntRadix");
bigIntSetFunctionName(parseBigIntRadix, "parseBigIntRadix");
