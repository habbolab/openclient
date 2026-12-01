function getAttachedBundle(i) {
  return i?.__habBundle ?? null;
}
__name(getAttachedBundle, "getAttachedBundle");
function toByteArrayContent(i) {
  return i instanceof Uint8Array ? ByteArray.fromBytesCopy(i) : i;
}
__name(toByteArrayContent, "toByteArrayContent");
