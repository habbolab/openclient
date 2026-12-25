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
__name(bigIntBitLength, "bigIntBitLength");
