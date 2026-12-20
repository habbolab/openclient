function getAttachedBundle(target) {
  return target?.__habBundle ?? null;
}
__name(getAttachedBundle, "getAttachedBundle");
function toByteArrayContent(content) {
  return content instanceof Uint8Array ? ByteArray.fromBytesCopy(content) : content;
}
__name(toByteArrayContent, "toByteArrayContent");
