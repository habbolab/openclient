function bigIntBitCount(value) {
  let magnitude = value < 0n ? ~value : value;
  let count = 0;
  for (; magnitude > 0n;) {
    if ((magnitude & 1n) !== 0n) {
      count++;
    }
    magnitude >>= 1n;
  }
  return count;
}
__name(bigIntBitCount, "bigIntBitCount");
bigIntSetFunctionName(bigIntBitCount, "bigIntBitCount");
