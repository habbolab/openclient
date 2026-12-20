function parseBigIntRadix(text, radix) {
  let base = Math.trunc(radix);
  if (base < 2 || base > 36) return 0n;
  let negative = false;
  let result = 0n;
  for (let char of text.toLowerCase()) {
    if (char === "-" && result === 0n) {
      negative = true;
      continue;
    }
    let index = radixDigits.indexOf(char);
    if (!(index < 0 || index >= base)) {
      result = result * BigInt(base) + BigInt(index);
    }
  }
  return negative ? -result : result;
}
__name(parseBigIntRadix, "parseBigIntRadix");
bigIntSetFunctionName(parseBigIntRadix, "parseBigIntRadix");
