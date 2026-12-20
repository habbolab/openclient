function bigIntToSignedBytes(value) {
  if (value === 0n) return Uint8Array.of(0);
  if (value > 0n) {
    let bytes = Array.from(bigIntMagnitudeToBytes(value));
    if ((bytes[0] ?? 0) & 128) {
      bytes.unshift(0);
    }
    return Uint8Array.from(bytes);
  }
  let byteCount = Math.max(1, Math.ceil((bigIntBitLength(-value) + 1) / 8));
  let twosComplement = Array.from(bigIntMagnitudeToBytes((1n << BigInt(byteCount * 8)) + value, byteCount));
  for (; twosComplement.length > 1 && twosComplement[0] === 255 && ((twosComplement[1] ?? 0) & 128) === 128;)
    twosComplement = twosComplement.slice(1);
  return Uint8Array.from(twosComplement);
}
__name(bigIntToSignedBytes, "bigIntToSignedBytes");
bigIntSetFunctionName(bigIntToSignedBytes, "bigIntToSignedBytes");
