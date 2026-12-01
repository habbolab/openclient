function getAirAssetBitmap(i) {
  let e = airAssetBitmapCache.get(i);
  if (e != null) return e.clone();
  let t = getAirAssetLibrary();
  if (t == null) throw new Error(`HabboAir asset library is not loaded. Tried to resolve "${i}".`);
  let a = t.getAssetByName(i)?.content;
  if (a == null) throw new Error(`HabboAir asset "${i}" is missing from the preloaded asset library.`);
  let s;
  if (a instanceof BitmapData) {
    s = a.clone();
  } else {
    s = airAssetImageDecoder.decode(toAssetByteArray(a));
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
