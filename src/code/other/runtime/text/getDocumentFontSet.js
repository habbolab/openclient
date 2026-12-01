function getDocumentFontSet() {
  return typeof document > "u" || document.fonts == null ? null : document.fonts;
}
__name(getDocumentFontSet, "getDocumentFontSet");
function assetContentToByteArray(i) {
  if (i instanceof ByteArray) return i.clone();
  if (i instanceof Uint8Array) return ByteArray.fromBytesCopy(i.slice());
  if (i instanceof ArrayBuffer) return ByteArray.fromBytesCopy(new Uint8Array(i.slice(0)));
  if (typeof i == "string") return ByteArray.fromUTF8String(i);
  throw new Error(`Unsupported HabboWindowManagerCom asset content type: ${typeof i}`);
}
__name(assetContentToByteArray, "assetContentToByteArray");
