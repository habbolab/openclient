function getDocumentFontSet() {
  return typeof document > "u" || document.fonts == null ? null : document.fonts;
}
__name(getDocumentFontSet, "getDocumentFontSet");
function assetContentToByteArray(content) {
  if (content instanceof ByteArray) return content.clone();
  if (content instanceof Uint8Array) return ByteArray.fromBytesCopy(content.slice());
  if (content instanceof ArrayBuffer) return ByteArray.fromBytesCopy(new Uint8Array(content.slice(0)));
  if (typeof content == "string") return ByteArray.fromUTF8String(content);
  throw new Error(`Unsupported HabboWindowManagerCom asset content type: ${typeof content}`);
}
__name(assetContentToByteArray, "assetContentToByteArray");
