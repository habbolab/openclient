var bigIntDefineProperty = Object.defineProperty;
var bigIntSetFunctionName = __name(
  (target, value) => bigIntDefineProperty(target, "name", { value, configurable: true }),
  "__name",
);
var radixDigits = "0123456789abcdefghijklmnopqrstuvwxyz";
function bigIntBitLength(value) {
  let magnitude = value < 0n ? ~value : value;
  let length = 0;
  for (; magnitude > 0n;) {
    magnitude >>= 1n;
    length++;
  }
  return length;
}
__name(bigIntBitLength, "bigIntBitLength");
bigIntSetFunctionName(bigIntBitLength, "bigIntBitLength");
