function toByteArray(values) {
  return ByteArray.fromBytesCopy(Uint8Array.from(Array.from(values, (value) => wrapByte(Number(value)))));
}
__name(toByteArray, "toByteArray");
