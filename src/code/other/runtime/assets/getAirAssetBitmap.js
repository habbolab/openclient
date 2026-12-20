function getAirAssetBitmap(i) {
  let e = airAssetBitmapCache.get(i);
  if (e != null) return e.clone();
  let airAssetLibrary = getAirAssetLibrary();
  if (airAssetLibrary == null) throw new Error(`HabboAir asset library is not loaded. Tried to resolve "${i}".`);
  let content = airAssetLibrary.getAssetByName(i)?.content;
  if (content == null) throw new Error(`HabboAir asset "${i}" is missing from the preloaded asset library.`);
  let s;
  if (content instanceof BitmapData) {
    s = content.clone();
  } else {
    s = airAssetImageDecoder.decode(toAssetByteArray(content));
  }
  airAssetBitmapCache.set(i, s);
  return s.clone();
}
__name(getAirAssetBitmap, "getAirAssetBitmap");
function toAssetByteArray(i) {
  if (i instanceof ByteArray) return i.clone();
  if (i instanceof Uint8Array) return ByteArray.fromBytesCopy(i.slice());
  if (typeof i == "string") return ByteArray.fromUTF8String(i);
  throw new Error(`Unsupported HabboAir asset content type: ${typeof i}`);
}
__name(toAssetByteArray, "assetContentToByteArray");
