function getAirAssetBitmap(assetName) {
  let cachedBitmap = airAssetBitmapCache.get(assetName);
  if (cachedBitmap != null) return cachedBitmap.clone();
  let airAssetLibrary = getAirAssetLibrary();
  if (airAssetLibrary == null)
    throw new Error(`HabboAir asset library is not loaded. Tried to resolve "${assetName}".`);
  let content = airAssetLibrary.getAssetByName(assetName)?.content;
  if (content == null) throw new Error(`HabboAir asset "${assetName}" is missing from the preloaded asset library.`);
  let bitmapData;
  if (content instanceof BitmapData) {
    bitmapData = content.clone();
  } else {
    bitmapData = airAssetImageDecoder.decode(toAssetByteArray(content));
  }
  airAssetBitmapCache.set(assetName, bitmapData);
  return bitmapData.clone();
}
__name(getAirAssetBitmap, "getAirAssetBitmap");
function toAssetByteArray(content) {
  if (content instanceof ByteArray) return content.clone();
  if (content instanceof Uint8Array) return ByteArray.fromBytesCopy(content.slice());
  if (typeof content == "string") return ByteArray.fromUTF8String(content);
  throw new Error(`Unsupported HabboAir asset content type: ${typeof content}`);
}
__name(toAssetByteArray, "assetContentToByteArray");
