function toByteArray(i) {
  return ByteArray.fromBytesCopy(Uint8Array.from(Array.from(i, (e) => wrapByte(Number(e)))));
}
__name(toByteArray, "toByteArray");
