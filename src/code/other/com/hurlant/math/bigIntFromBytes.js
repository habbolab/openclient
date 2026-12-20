function bigIntFromBytes(bytes, unsigned) {
  let result = 0n;
  for (let byte of bytes) result = (result << 8n) | BigInt(byte);
  if (!unsigned && bytes.length > 0 && (bytes[0] & 128) !== 0) {
    result -= 1n << BigInt(bytes.length * 8);
  }
  return result;
}
__name(bigIntFromBytes, "bigIntFromBytes");
bigIntSetFunctionName(bigIntFromBytes, "bigIntFromBytes");
