function bigIntMagnitudeToBytes(value, minLength = 0) {
  let magnitude = value < 0n ? -value : value;
  let bytes = [];
  for (; magnitude > 0n;) {
    bytes.push(Number(magnitude & 0xffn));
    magnitude >>= 8n;
  }
  for (bytes.length === 0 && bytes.push(0); bytes.length < minLength;) bytes.push(0);
  bytes.reverse();
  return Uint8Array.from(bytes);
}
__name(bigIntMagnitudeToBytes, "bigIntMagnitudeToBytes");
bigIntSetFunctionName(bigIntMagnitudeToBytes, "bigIntMagnitudeToBytes");
