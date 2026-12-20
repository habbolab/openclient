function bigIntLowestSetBit(value) {
  let index = 0;
  let remaining = value;
  for (; (remaining & 1n) === 0n;) {
    remaining >>= 1n;
    index++;
  }
  return index;
}
__name(bigIntLowestSetBit, "bigIntLowestSetBit");
bigIntSetFunctionName(bigIntLowestSetBit, "bigIntLowestSetBit");
