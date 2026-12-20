var bigIntDefineProperty = Object.defineProperty;
var bigIntSetFunctionName = __name(
  (i, value) => bigIntDefineProperty(i, "name", { value, configurable: true }),
  "__name",
);
var radixDigits = "0123456789abcdefghijklmnopqrstuvwxyz";
function bigIntBitLength(i) {
  let e = i < 0n ? ~i : i;
  let t = 0;
  for (; e > 0n;) {
    e >>= 1n;
    t++;
  }
  return t;
}
__name(bigIntBitLength, "bigIntBitLength");
bigIntSetFunctionName(bigIntBitLength, "bigIntBitLength");
